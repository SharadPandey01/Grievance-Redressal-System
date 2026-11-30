const readline = require('node:readline');

const args = process.argv.slice(2);
const confirmedMode = args.includes('--confirm');
const helpMode = args.includes('--help');
const unknownArgs = args.filter((arg) => !['--confirm', '--help'].includes(arg));

const dictionaryWords = new Set(
  `a about access account action active activity after again all also an and any application are area arrange as assessment assignment at available awaiting away back bank be before between block book broken building but by campus camera can card centre check class classroom closed college complaint complaints concern connection course correct correction could day deadline details department desk did display document does down during east email engineer entrance error exam examination excellent expected faculty facility fail failed failure fee few file fixed floor follow following for from gate good great grievance hall has have help helpful here high history hostel hot hour id in incorrect issue it item its late leak leakage library light list location lock locked lost main mail marks mess missing month more multiple near need new no not notice of off on one online outage over overdue page paid part password path payment phone pipe portal poor posted printer problem problems process processed project provide please quality quick quickly raised record records request residence resolution resolved respond response result return returned room schedule scheduled school section service several shared shuttle slow student students study submit submitted support system team term test than thank that the their there these they this time timetable to too took up update updated unavailable upload use user used using valid very was water way week well were wifi wireless with work working works would wrong gym`.split(/\s+/)
);

const suspiciousKeyboardPatterns = [
  /qwerty/i,
  /asdf/i,
  /zxcv/i,
  /hjkl/i,
];

function isDictionaryLike(word) {
  if (dictionaryWords.has(word)) return true;

  const candidates = [];
  if (word.length > 4 && word.endsWith('ies')) candidates.push(`${word.slice(0, -3)}y`);
  if (word.length > 4 && word.endsWith('es')) candidates.push(word.slice(0, -2));
  if (word.length > 3 && word.endsWith('s')) candidates.push(word.slice(0, -1));
  if (word.length > 5 && word.endsWith('ing')) {
    const stem = word.slice(0, -3);
    candidates.push(stem, `${stem}e`);
  }
  if (word.length > 4 && word.endsWith('ed')) {
    const stem = word.slice(0, -2);
    candidates.push(stem, `${stem}e`);
  }

  return candidates.some((candidate) => dictionaryWords.has(candidate));
}

function getGibberishReasons(title) {
  const normalizedTitle = String(title || '').toLowerCase().replace(/wi-fi/g, 'wifi');
  const words = normalizedTitle.match(/[a-z]+/g) || [];
  const letters = words.join('');
  const dictionaryWordCount = words.filter(isDictionaryLike).length;
  const reasons = [];

  if (letters.length >= 4 && !/[aeiou]/.test(letters)) {
    reasons.push('no vowels');
  }

  if (
    suspiciousKeyboardPatterns.some((pattern) => pattern.test(normalizedTitle)) ||
    words.some((word) => (
      word.length >= 6 &&
      !isDictionaryLike(word) &&
      /[bcdfghjklmnpqrstvwxyz]{5,}/.test(word)
    ))
  ) {
    reasons.push('random-looking character sequence');
  }

  if (dictionaryWordCount < 2) {
    reasons.push(`only ${dictionaryWordCount} dictionary-like word(s)`);
  }

  return reasons;
}

function printCandidates(candidates) {
  if (candidates.length === 0) {
    console.log('No complaints matched the gibberish-title checks.');
    return;
  }

  console.log(`\nFound ${candidates.length} candidate complaint(s):`);
  for (const { complaint, reasons } of candidates) {
    console.log(
      `- ${complaint._id} | ${complaint.code || 'no code'} | ${complaint.status} | ` +
      `${JSON.stringify(complaint.title)} | ${reasons.join('; ')}`
    );
  }
}

function requestDeletionConfirmation(count) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Confirmation requires an interactive terminal. No records were deleted.');
  }

  const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    terminal.question(
      `Review the list above. Type DELETE to remove these ${count} complaint(s) and their related records: `,
      (answer) => {
        terminal.close();
        resolve(answer.trim() === 'DELETE');
      }
    );
  });
}

async function main() {
  if (helpMode) {
    console.log('Usage: node scripts/cleanup-gibberish-complaints.js [--confirm]');
    console.log('Dry-run is the default. --confirm lists candidates and prompts before deleting.');
    return;
  }
  if (unknownArgs.length) {
    throw new Error(`Unknown argument(s): ${unknownArgs.join(', ')}. Use --help for usage.`);
  }

  require('dotenv').config();
  const mongoose = require('mongoose');
  const Complaint = require('../src/models/Complaint');
  const StatusLog = require('../src/models/StatusLog');
  const Comment = require('../src/models/Comment');
  const Feedback = require('../src/models/Feedback');
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error('MONGODB_URI must be set in server/.env.');

  await mongoose.connect(mongoUri);
  try {
    const complaints = await Complaint.find({})
      .select('_id code title status')
      .sort({ createdAt: 1, _id: 1 })
      .lean();
    const candidates = complaints
      .map((complaint) => ({ complaint, reasons: getGibberishReasons(complaint.title) }))
      .filter(({ reasons }) => reasons.length > 0);

    printCandidates(candidates);
    if (candidates.length === 0) return;

    if (!confirmedMode) {
      console.log('\nDry run only; nothing was deleted. Review the list, then rerun with --confirm to proceed.');
      return;
    }

    const confirmed = await requestDeletionConfirmation(candidates.length);
    if (!confirmed) {
      console.log('Confirmation did not match. No records were deleted.');
      return;
    }

    const complaintIds = candidates.map(({ complaint }) => complaint._id);
    const [statusLogs, comments, feedback] = await Promise.all([
      StatusLog.deleteMany({ complaint: { $in: complaintIds } }),
      Comment.deleteMany({ complaint: { $in: complaintIds } }),
      Feedback.deleteMany({ complaint: { $in: complaintIds } }),
    ]);
    const complaintsDeleted = await Complaint.deleteMany({ _id: { $in: complaintIds } });

    console.log(
      `Deleted ${complaintsDeleted.deletedCount} complaint(s), ` +
      `${statusLogs.deletedCount} status log(s), ${comments.deletedCount} comment(s), ` +
      `and ${feedback.deletedCount} feedback record(s).`
    );
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Cleanup failed:', error);
    process.exitCode = 1;
  });
}

module.exports = { getGibberishReasons };
