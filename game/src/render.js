// DOM rendering for Tide & Ember: title screen, the duel table with both
// hands, and the win / loss screens. Pure view — rules live in engine.js.

import { SUITS } from "./cards.js";
import { MAX_LIFE, cardBonus } from "./engine.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardFace(card, opts = {}) {
  const suit = SUITS[card.suit];
  const bonus = opts.bonus || 0;
  const playable = opts.playable !== false;
  return `
  <article class="card suit-${card.suit} ${playable ? "playable" : "dim"} ${opts.small ? "small" : ""}"
    style="--suit:${suit.color};--deep:${suit.deep}"
    ${opts.index !== undefined ? `data-play="${opts.index}" tabindex="0" role="button" aria-label="Play ${esc(card.name)}"` : ""}>
    <header><span class="cost" title="Aether cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}</span></header>
    <div class="art"><span class="glyph">${suit.glyph}</span><span class="power">${card.power}${bonus ? `<em>+${bonus}</em>` : ""}</span></div>
    <p class="card-text">${esc(card.text)}</p>
    <footer><span>${suit.glyph} ${suit.name}</span><span>${card.kind.toUpperCase()}</span></footer>
    ${opts.key ? `<kbd>${opts.key}</kbd>` : ""}
  </article>`;
}

function cardBack(label) {
  return `<article class="card back" aria-label="${esc(label)}"><div class="back-mark">≈▲</div><span>TIDE &amp; EMBER</span></article>`;
}

function lifeBar(who, label) {
  const pct = Math.round((who.life / MAX_LIFE) * 100);
  return `
  <div class="duellist">
    <div class="duellist-top"><strong>${esc(label)}</strong>
      <span class="life">♥ ${who.life} / ${MAX_LIFE}</span>
      ${who.shield ? `<span class="shield">⛨ ${who.shield} shield</span>` : ""}
      ${who.burnTurns ? `<span class="burning">▲ burn ${who.burn} ×${who.burnTurns}</span>` : ""}
    </div>
    <div class="bar"><div class="bar-fill" style="width:${pct}%"></div></div>
  </div>`;
}

function aetherPips(who) {
  let pips = "";
  for (let i = 0; i < 6; i++) pips += `<span class="pip ${i < who.aether ? "on" : ""}"></span>`;
  return `<div class="aether" title="Aether"><span class="aether-label">AETHER ${who.aether}</span>${pips}</div>`;
}

export function renderTitle(state) {
  const showcase = [
    { name: "Magma Fist", suit: "ember", cost: 3, kind: "damage", power: 9, text: "Deal 9 damage." },
    { name: "Deep Current", suit: "tide", cost: 3, kind: "heal", power: 10, text: "Restore 10 life." },
    { name: "Thunderhead", suit: "storm", cost: 4, kind: "damage", power: 13, text: "Deal 13 damage." },
    { name: "Sap Drain", suit: "thorn", cost: 2, kind: "drain", power: 4, text: "Deal 4 damage, restore 4 life." },
  ];
  return `
  <section class="screen title-screen">
    <div class="title-copy">
      <p class="eyebrow">A DUELLING CARD GAME</p>
      <h1>TIDE <span>&amp;</span> EMBER</h1>
      <p class="tagline">Out-read the Warden. Chain a suit for <b>Resonance +2</b>,
        counter its last suit for <b>Counter +2</b>, and spend your aether before it spends you.</p>
      <div class="wheel">
        <span style="--suit:${SUITS.tide.color}">≈ Tide</span> beats
        <span style="--suit:${SUITS.ember.color}">▲ Ember</span> beats
        <span style="--suit:${SUITS.thorn.color}">✿ Thorn</span> beats
        <span style="--suit:${SUITS.storm.color}">ϟ Storm</span> beats Tide
      </div>
      <button id="start" class="big-button">▶ Start the duel</button>
      <p class="keys">Mouse: click a card &nbsp;·&nbsp; Keys <kbd>1</kbd>–<kbd>8</kbd> play a card,
        <kbd>E</kbd> ends your turn, <kbd>R</kbd> restarts</p>
      <ul class="how">
        <li><b>30 life each.</b> Shield halves each turn, burn ticks twice.</li>
        <li><b>The Warden telegraphs its intent</b> — shield it, heal through it, or race it.</li>
        <li><b>Aether grows</b> from 3 to 6 as the duel deepens. Unspent aether is wasted.</li>
      </ul>
    </div>
    <div class="fan">${showcase.map((c, i) => `<div class="fan-card" style="--tilt:${(i - 1.5) * 7}deg">${cardFace(c)}</div>`).join("")}</div>
  </section>`;
}

export function renderDuel(state) {
  const foeCards = state.foe.hand.map(() => cardBack("Warden card")).join("");
  const yourCards = state.you.hand.map((card, i) => cardFace(card, {
    index: i, key: i + 1, bonus: cardBonus(state, card, true),
    playable: card.cost <= state.you.aether,
  })).join("");
  const arena = state.arena.length
    ? state.arena.map(({ card, by, note }) => `
        <div class="arena-slot">${cardFace(card, { small: true })}
        <p>${esc(by)} — ${esc(note)}</p></div>`).join("")
    : `<div class="arena-empty">Play a card — chain the same suit for Resonance +2</div>`;
  const intent = state.intent
    ? `<div class="intent">⚠ Warden intent: <b>${esc(state.intent.name)}</b>
         (${SUITS[state.intent.suit].glyph} ${SUITS[state.intent.suit].name}, power ${state.intent.power}) — counter it!</div>`
    : `<div class="intent calm">The Warden is gathering aether…</div>`;
  return `
  <section class="screen duel-screen">
    <header class="topbar">
      <span class="logo">≈▲ TIDE &amp; EMBER</span>
      <span class="turn">TURN ${state.turn}</span>
      <span class="score">Score — You ♥ ${state.you.life} · Warden ♥ ${state.foe.life}</span>
      <button id="restart" class="ghost-button">↻ Restart (R)</button>
    </header>
    <div class="foe-row">
      ${lifeBar(state.foe, "THE WARDEN")}
      <div class="hand foe-hand">${foeCards}</div>
      <div class="pile">Deck<br><b>${state.foe.deck.length}</b></div>
    </div>
    ${intent}
    <div class="arena">${arena}
      <div class="log">${state.log.slice(-4).map((l) => `<p>${esc(l)}</p>`).join("")}</div>
    </div>
    ${state.banner ? `<div class="banner">${esc(state.banner)}</div>` : ""}
    <div class="you-row">
      ${lifeBar(state.you, "YOU")}
      ${aetherPips(state.you)}
      <button id="end-turn" class="big-button end">End turn ⏎ <small>(E)</small></button>
      <div class="pile">Deck<br><b>${state.you.deck.length}</b></div>
    </div>
    <div class="hand your-hand">${yourCards || `<p class="empty-hand">No cards — end your turn to draw.</p>`}</div>
  </section>`;
}

export function renderEnd(state) {
  const won = state.screen === "win";
  return `
  <section class="screen end-screen ${won ? "won" : "lost"}">
    <p class="eyebrow">${won ? "THE WARDEN FALLS" : "THE TIDE TAKES YOU"}</p>
    <h1>${won ? "🏆 VICTORY" : "💀 DEFEAT"}</h1>
    <p class="tagline">${won
      ? "Ember and tide both bow. The table is yours, duellist."
      : "The Warden keeps the table — this time. Shuffle up and read its intent closer."}</p>
    <div class="final-score">
      <div><span>YOUR LIFE</span><b>♥ ${state.you.life}</b></div>
      <div><span>WARDEN LIFE</span><b>♥ ${state.foe.life}</b></div>
      <div><span>TURNS</span><b>${state.turn}</b></div>
      <div><span>CARDS PLAYED</span><b>${state.cardsPlayed}</b></div>
      <div><span>BIGGEST HIT</span><b>${state.biggestHit}</b></div>
    </div>
    <button id="again" class="big-button">↻ Duel again (R)</button>
  </section>`;
}

export function render(state) {
  if (state.screen === "title") return renderTitle(state);
  if (state.screen === "win" || state.screen === "loss") return renderEnd(state);
  return renderDuel(state);
}
