// Duel rules for Tide & Ember: aether, hands, resonance combos, the suit
// counter-wheel, burn ticks, and the Warden's readable, counterable AI.

import { SUITS, buildDeck } from "./cards.js";

export const MAX_LIFE = 30;

function makeDuellist(name, rng) {
  return {
    name, life: MAX_LIFE, shield: 0, burn: 0, burnTurns: 0,
    aether: 0, deck: buildDeck(rng), hand: [], discard: [],
  };
}

export function newDuel(rng = Math.random) {
  const state = {
    screen: "title", turn: 1, phase: "player",
    you: makeDuellist("You", rng),
    foe: makeDuellist("The Warden", rng),
    playedThisTurn: [], foeLastSuit: null, yourLastSuit: null,
    arena: [], log: ["The Warden shuffles a deck of storms."],
    intent: null, winner: null, cardsPlayed: 0, biggestHit: 0,
    banner: "", rng,
  };
  drawCards(state, state.you, 5);
  drawCards(state, state.foe, 5);
  return state;
}

export function startDuel(state) {
  state.screen = "duel";
  beginTurn(state, state.you);
  planIntent(state);
  pushLog(state, "Your move. Spend aether, chain a suit for Resonance.");
}

export function drawCards(state, who, count) {
  for (let i = 0; i < count; i++) {
    if (who.deck.length === 0) {
      who.deck = who.discard.splice(0);
      for (let k = who.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [who.deck[k], who.deck[j]] = [who.deck[j], who.deck[k]];
      }
      if (who.deck.length === 0) return;
    }
    if (who.hand.length < 8) who.hand.push(who.deck.pop());
  }
}

function beginTurn(state, who) {
  who.aether = Math.min(3 + Math.floor((state.turn - 1) / 2), 6);
  who.shield = Math.floor(who.shield / 2);
  if (who.burnTurns > 0) {
    hurt(state, who, who.burn, true);
    who.burnTurns -= 1;
    pushLog(state, `${who.name} burns for ${who.burn}.`);
    if (who.burnTurns === 0) who.burn = 0;
  }
  drawCards(state, who, 1);
}

// Bonus a card earns right now: +2 Resonance when it repeats the suit you
// just played, +2 Counter when its suit beats the foe's last suit.
export function cardBonus(state, card, isPlayer) {
  let bonus = 0;
  const last = isPlayer ? state.playedThisTurn[state.playedThisTurn.length - 1] : null;
  if (last && last.suit === card.suit) bonus += 2;
  const foeSuit = isPlayer ? state.foeLastSuit : state.yourLastSuit;
  if (foeSuit && SUITS[card.suit].beats === foeSuit) bonus += 2;
  return bonus;
}

function hurt(state, who, amount, pierce = false) {
  let left = amount;
  if (!pierce && who.shield > 0) {
    const blocked = Math.min(who.shield, left);
    who.shield -= blocked;
    left -= blocked;
  }
  who.life = Math.max(0, who.life - left);
  return left;
}

export function playCard(state, who, foe, index, isPlayer) {
  const card = who.hand[index];
  if (!card || card.cost > who.aether || state.winner) return null;
  who.hand.splice(index, 1);
  who.aether -= card.cost;
  who.discard.push(card);
  const bonus = cardBonus(state, card, isPlayer);
  const power = card.power + bonus;
  let note = "";
  switch (card.kind) {
    case "damage": {
      const dealt = hurt(state, foe, power);
      note = `${dealt} damage`;
      if (isPlayer) state.biggestHit = Math.max(state.biggestHit, dealt);
      break;
    }
    case "pierce": note = `${hurt(state, foe, power, true)} piercing damage`; break;
    case "shield": who.shield += power; note = `+${power} shield`; break;
    case "heal": who.life = Math.min(MAX_LIFE, who.life + power); note = `+${power} life`; break;
    case "draw": drawCards(state, who, card.power); note = `drew ${card.power}`; break;
    case "burn": foe.burn = power; foe.burnTurns = 2; note = `burn ${power} x2`; break;
    case "surge": who.aether += card.power; note = `+${card.power} aether`; break;
    case "drain": {
      const dealt = hurt(state, foe, power);
      who.life = Math.min(MAX_LIFE, who.life + Math.ceil(power * 0.75));
      note = `${dealt} damage, life restored`;
      break;
    }
    case "ward": who.shield += power; drawCards(state, who, 1); note = `+${power} shield, drew 1`; break;
  }
  if (isPlayer) {
    state.playedThisTurn.push(card);
    state.yourLastSuit = card.suit;
    state.cardsPlayed += 1;
  } else {
    state.foeLastSuit = card.suit;
  }
  state.arena = [{ card, by: who.name, note, bonus }];
  state.banner = bonus > 0 ? `${card.name} +${bonus} bonus — ${note}` : `${card.name} — ${note}`;
  pushLog(state, `${who.name} played ${card.name}: ${note}.`);
  checkWinner(state);
  return card;
}

function checkWinner(state) {
  if (state.foe.life <= 0) { state.winner = "you"; state.screen = "win"; }
  else if (state.you.life <= 0) { state.winner = "foe"; state.screen = "loss"; }
}

// The Warden telegraphs its strongest affordable card as an intent, so the
// player can shield, heal, or race it — then plays greedily but not perfectly.
export function planIntent(state) {
  const foe = state.foe;
  const budget = Math.min(3 + Math.floor(state.turn / 2), 6);
  const affordable = foe.hand.filter((c) => c.cost <= budget);
  if (!affordable.length) { state.intent = null; return; }
  const threat = (c) => (["damage", "pierce", "drain", "burn"].includes(c.kind) ? c.power : c.power * 0.6);
  state.intent = affordable.slice().sort((a, b) => threat(b) - threat(a))[0];
}

export function endPlayerTurn(state) {
  if (state.winner || state.phase !== "player") return [];
  state.phase = "foe";
  state.playedThisTurn = [];
  beginTurn(state, state.foe);
  const played = [];
  let guard = 0;
  while (!state.winner && guard++ < 4) {
    const foe = state.foe;
    const playable = foe.hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.cost <= foe.aether);
    if (!playable.length) break;
    playable.sort((a, b) => scoreForWarden(state, b.card) - scoreForWarden(state, a.card));
    const pick = playable[0];
    if (scoreForWarden(state, pick.card) <= 0 && foe.hand.length > 3) break;
    const card = playCard(state, foe, state.you, pick.index, false);
    if (card) played.push(card);
  }
  if (!state.winner) {
    state.turn += 1;
    state.phase = "player";
    beginTurn(state, state.you);
    planIntent(state);
    pushLog(state, `Turn ${state.turn}. The Warden telegraphs its next move.`);
  }
  return played;
}

function scoreForWarden(state, card) {
  const foe = state.foe;
  let score = card.power - card.cost;
  if (card.kind === "heal" && foe.life > 20) score -= 6;
  if (card.kind === "shield" && foe.shield > 8) score -= 4;
  if (["damage", "pierce", "drain"].includes(card.kind) && state.you.life <= card.power) score += 50;
  if (card.kind === "draw" || card.kind === "surge") score += 2;
  return score;
}

function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}
