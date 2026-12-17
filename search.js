const posts = require("./posts.json");

const groups = {
  job: ["job", "jobs", "chakri", "chakuri", "চাকরি", "চাকুরি"],
  intern: ["intern", "internship", "ইন্টার্ন", "ইন্টার্নশিপ"],
  software: ["software", "softwar", "সফটওয়্যার"],
};

const normal = new Map();
for (const [main, words] of Object.entries(groups)) {
  for (const w of words) normal.set(w.normalize("NFC"), main);
}

const tokenize = (text) =>
  text
    .normalize("NFC")
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => normal.get(w) || w);

// Build the inverted index: word -> { postNumber: count }
const index = new Map();
const lengths = [];

posts.forEach((p, id) => {
  const words = tokenize(`${p.title} ${p.org}`);
  lengths[id] = words.length;
  for (const w of words) {
    if (!index.has(w)) index.set(w, {});
    index.get(w)[id] = (index.get(w)[id] || 0) + 1;
  }
});

const avgLength = lengths.reduce((a, b) => a + b, 0) / posts.length;

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + cost);
    }
    row = next;
  }
  return row[b.length];
}

function correct(word) {
  if (index.has(word) || word.length < 4) return word;

  let best = word;
  let bestDistance = word.length > 6 ? 3 : 2;

  for (const known of [...normal.keys(), ...index.keys()]) {
    const d = distance(word, known);
    if (d < bestDistance) {
      best = normal.get(known) || known;
      bestDistance = d;
    }
  }
  return best;
}

function search(query) {
  const k1 = 1.2;
  const b = 0.75;
  const scores = {};

  for (const w of new Set(tokenize(query).map(correct))) {
    const matches = index.get(w);
    if (!matches) continue;

    const df = Object.keys(matches).length;
    const idf = Math.log(1 + (posts.length - df + 0.5) / (df + 0.5));

    for (const [id, tf] of Object.entries(matches)) {
      const norm = k1 * (1 - b + (b * lengths[id]) / avgLength);
      scores[id] = (scores[id] || 0) + (idf * tf * (k1 + 1)) / (tf + norm);
    }
  }

  const today = new Date().toLocaleDateString("en-CA");

  return Object.entries(scores)
    .map(([id, score]) => ({ ...posts[id], score: Number(score.toFixed(3)) }))
    .filter((p) => p.deadline >= today)
    .sort((a, b) => b.score - a.score);
}

module.exports = search;

if (require.main === module) {
  const results = search(process.argv.slice(2).join(" "));
  console.log(results.length ? results : "No results");
}