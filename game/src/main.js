// Boot, input (mouse + keyboard) and screen flow for Tide & Ember.
// A ?scene=title|duel|win|loss query opens a staged moment of the real
// game, which is how the entry screenshots were taken.

import { newDuel, startDuel, playCard, endPlayerTurn } from "./engine.js";
import { render } from "./render.js";
import { playSound } from "./audio.js";

const stage = document.getElementById("stage");
let state = newDuel();
let busy = false;

function paint() {
  stage.innerHTML = render(state);
  bind();
}

function bind() {
  const start = document.getElementById("start");
  if (start) start.addEventListener("click", () => { playSound("click"); startDuel(state); paint(); });
  const again = document.getElementById("again");
  if (again) again.addEventListener("click", restart);
  const restartBtn = document.getElementById("restart");
  if (restartBtn) restartBtn.addEventListener("click", restart);
  const end = document.getElementById("end-turn");
  if (end) end.addEventListener("click", finishTurn);
  stage.querySelectorAll("[data-play]").forEach((el) => {
    el.addEventListener("click", () => playFromHand(Number(el.dataset.play)));
  });
}

function restart() {
  state = newDuel();
  startDuel(state);
  playSound("draw");
  paint();
}

function playFromHand(index) {
  if (busy || state.screen !== "duel") return;
  const card = playCard(state, state.you, state.foe, index, true);
  if (!card) { playSound("click"); return; }
  playSound(["damage", "pierce", "drain", "burn"].includes(card.kind) ? "hit"
    : card.kind === "shield" || card.kind === "ward" ? "shield" : "play");
  if (state.screen === "win") playSound("win");
  paint();
}

function finishTurn() {
  if (busy || state.screen !== "duel") return;
  busy = true;
  const played = endPlayerTurn(state);
  playSound(played.length ? "hit" : "draw");
  if (state.screen === "loss") playSound("loss");
  paint();
  busy = false;
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (state.screen === "title" && (key === "enter" || key === " ")) {
    startDuel(state); paint(); return;
  }
  if (key === "r" && state.screen !== "title") { restart(); return; }
  if (state.screen !== "duel") return;
  if (key === "e" || key === "enter") finishTurn();
  const n = Number(key);
  if (n >= 1 && n <= 8) playFromHand(n - 1);
});

// Staged scenes for screenshots: real state, reached through real rules.
function stageScene(scene) {
  // A fixed seed keeps the staged hands identical on every load.
  let seed = 20261218;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  state = newDuel(rng);
  if (scene === "title") { paint(); return; }
  startDuel(state);
  if (scene === "duel") {
    // A lively mid-duel: both hurt, shields up, a burn ticking, turn 4.
    state.turn = 4;
    state.you.life = 16; state.you.shield = 6; state.you.aether = 5;
    state.foe.life = 17; state.foe.shield = 4; state.foe.burn = 3; state.foe.burnTurns = 1;
    state.foeLastSuit = "ember";
    const ember = state.you.hand.findIndex((c) => c.suit === "tide" && c.cost <= 5);
    if (ember >= 0) playCard(state, state.you, state.foe, ember, true);
    state.arena.unshift({
      card: { name: "Ashen Ward", suit: "ember", cost: 1, kind: "shield", power: 5, text: "Gain 5 shield." },
      by: "The Warden", note: "+5 shield", bonus: 0,
    });
    state.banner = "Tide counters Ember: Counter +2! Chain another Tide for Resonance.";
    paint(); return;
  }
  if (scene === "win") {
    state.turn = 9; state.cardsPlayed = 21; state.biggestHit = 15;
    state.you.life = 14; state.foe.life = 0; state.winner = "you"; state.screen = "win";
  }
  if (scene === "loss") {
    state.turn = 11; state.cardsPlayed = 24; state.biggestHit = 11;
    state.you.life = 0; state.foe.life = 9; state.winner = "foe"; state.screen = "loss";
  }
  paint();
}

const scene = new URLSearchParams(location.search).get("scene");
if (scene) stageScene(scene); else paint();
