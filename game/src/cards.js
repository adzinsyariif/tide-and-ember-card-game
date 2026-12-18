// The four suits of Tide & Ember, each with its own colour and shape so a
// card can be read at a glance, plus the card pool both duellists draw from.

export const SUITS = {
  ember: { name: "Ember", color: "#ff7a3c", deep: "#8f2d12", glyph: "▲", beats: "thorn" },
  thorn: { name: "Thorn", color: "#7ed957", deep: "#2e6b1e", glyph: "✿", beats: "storm" },
  storm: { name: "Storm", color: "#ffd23c", deep: "#8a6408", glyph: "ϟ", beats: "tide" },
  tide:  { name: "Tide",  color: "#3cc8ff", deep: "#12557f", glyph: "≈", beats: "ember" },
};

// kind: damage | pierce | shield | heal | draw | burn | surge | drain | ward
// power is the headline number printed big on the card.
export const CARD_POOL = [
  { id: "cinder-dart",   name: "Cinder Dart",   suit: "ember", cost: 1, kind: "damage", power: 4,  text: "Deal 4 damage." },
  { id: "magma-fist",    name: "Magma Fist",    suit: "ember", cost: 3, kind: "damage", power: 9,  text: "Deal 9 damage." },
  { id: "wildfire",      name: "Wildfire",      suit: "ember", cost: 2, kind: "burn",   power: 3,  text: "Burn 3: foe takes 3 at each turn start, twice." },
  { id: "ashen-ward",    name: "Ashen Ward",    suit: "ember", cost: 1, kind: "shield", power: 5,  text: "Gain 5 shield." },
  { id: "phoenix-gift",  name: "Phoenix Gift",  suit: "ember", cost: 2, kind: "heal",   power: 6,  text: "Restore 6 life." },
  { id: "bramble-spike", name: "Bramble Spike", suit: "thorn", cost: 1, kind: "pierce", power: 3,  text: "Deal 3 damage through shield." },
  { id: "root-snare",    name: "Root Snare",    suit: "thorn", cost: 2, kind: "ward",   power: 4,  text: "Gain 4 shield and draw a card." },
  { id: "sap-drain",     name: "Sap Drain",     suit: "thorn", cost: 2, kind: "drain",  power: 4,  text: "Deal 4 damage, restore 4 life." },
  { id: "elder-bark",    name: "Elder Bark",    suit: "thorn", cost: 3, kind: "shield", power: 11, text: "Gain 11 shield." },
  { id: "seedling",      name: "Seedling",      suit: "thorn", cost: 0, kind: "draw",   power: 1,  text: "Draw a card. Free." },
  { id: "spark-jab",     name: "Spark Jab",     suit: "storm", cost: 1, kind: "damage", power: 5,  text: "Deal 5 damage." },
  { id: "thunderhead",   name: "Thunderhead",   suit: "storm", cost: 4, kind: "damage", power: 13, text: "Deal 13 damage." },
  { id: "static-surge",  name: "Static Surge",  suit: "storm", cost: 0, kind: "surge",  power: 2,  text: "Gain 2 aether this turn. Free." },
  { id: "gale-step",     name: "Gale Step",     suit: "storm", cost: 1, kind: "draw",   power: 2,  text: "Draw 2 cards." },
  { id: "sky-lance",     name: "Sky Lance",     suit: "storm", cost: 2, kind: "pierce", power: 6,  text: "Deal 6 damage through shield." },
  { id: "wave-slap",     name: "Wave Slap",     suit: "tide",  cost: 1, kind: "damage", power: 4,  text: "Deal 4 damage." },
  { id: "undertow",      name: "Undertow",      suit: "tide",  cost: 2, kind: "drain",  power: 5,  text: "Deal 5 damage, restore 3 life." },
  { id: "mist-veil",     name: "Mist Veil",     suit: "tide",  cost: 1, kind: "shield", power: 6,  text: "Gain 6 shield." },
  { id: "deep-current",  name: "Deep Current",  suit: "tide",  cost: 3, kind: "heal",   power: 10, text: "Restore 10 life." },
  { id: "pearl-oracle",  name: "Pearl Oracle",  suit: "tide",  cost: 2, kind: "ward",   power: 6,  text: "Gain 6 shield and draw a card." },
];

export function buildDeck(rng) {
  const deck = [];
  for (const card of CARD_POOL) deck.push(card, card);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
