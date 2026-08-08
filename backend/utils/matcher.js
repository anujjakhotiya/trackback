const Report = require('../models/Report');
const Notification = require('../models/Notification');

/**
 * Very small heuristic matcher: whenever a new report comes in, look at
 * open reports of the opposite type and score them on category, location
 * and description overlap. If a candidate clears the threshold we mark
 * both reports as "matched" and drop a notification for each owner so an
 * admin can verify and approve a claim. This is intentionally simple -
 * the goal is a sensible auto-suggestion, not a guarantee.
 */
async function findAndLinkMatches(newReport) {
  const oppositeType = newReport.type === 'lost' ? 'found' : 'lost';

  const candidates = await Report.find({
    type: oppositeType,
    status: { $in: ['pending', 'matched'] },
    category: newReport.category,
  }).limit(25);

  if (!candidates.length) return null;

  const newWords = tokenize(`${newReport.title} ${newReport.description}`);

  let best = null;
  let bestScore = 0;

  for (const candidate of candidates) {
    let score = 0;

    if (candidate.category === newReport.category) score += 2;
    if (sameLocation(candidate.location, newReport.location)) score += 2;

    const candidateWords = tokenize(`${candidate.title} ${candidate.description}`);
    const overlap = newWords.filter((w) => candidateWords.includes(w)).length;
    score += Math.min(overlap, 4); // cap keyword contribution

    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  // Require at least category + one more signal before suggesting a match
  if (!best || bestScore < 3) return null;

  newReport.status = 'matched';
  newReport.matchedWith = best._id;
  best.status = 'matched';
  best.matchedWith = newReport._id;

  await Promise.all([newReport.save(), best.save()]);

  const lost = newReport.type === 'lost' ? newReport : best;
  const found = newReport.type === 'found' ? newReport : best;

  await Notification.create([
    {
      user: lost.user,
      report: found._id,
      message: `A possible match was found for your lost "${lost.title}" report near ${found.location}.`,
    },
    {
      user: found.user,
      report: lost._id,
      message: `Someone may be looking for the "${found.title}" item you reported found.`,
    },
  ]);

  return best;
}

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function sameLocation(a, b) {
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

module.exports = { findAndLinkMatches };
