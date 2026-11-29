#!/usr/bin/env node
/**
 * Thungara - Asset Size Budget & Bundle Performance Guard
 * Enforces strict byte budgets across application assets, data vectors,
 * and total precache bundle size to guarantee fast loading on mobile networks.
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;
const errors = [];

function check(desc, fn) {
  totalChecks++;
  try {
    fn();
    passedChecks++;
    console.log(`  [PASS] ${desc}`);
  } catch (err) {
    failedChecks++;
    const errMsg = err && err.message ? err.message : String(err);
    console.error(`  [FAIL] ${desc}: ${errMsg}`);
    errors.push({ desc, error: errMsg });
  }
}

function fmtKB(bytes) {
  return (bytes / 1024).toFixed(2) + ' KB';
}

console.log('======================================================================');
console.log('   THUNGARA ASSET SIZE BUDGET & PERFORMANCE GUARD');
console.log('======================================================================\n');

// Budget definitions in Bytes
const BUDGETS = [
  { file: 'app/index.html',        maxBytes: 160 * 1024, desc: 'HTML Application Shell (< 160 KB)' },
  { file: 'app/search-worker.js',  maxBytes: 35 * 1024,  desc: 'Search Web Worker Script (< 35 KB)' },
  { file: 'app/sw.js',             maxBytes: 5 * 1024,   desc: 'Service Worker Script (< 5 KB)' },
  { file: 'app/manifest.json',     maxBytes: 2 * 1024,   desc: 'PWA Web App Manifest (< 2 KB)' },
  { file: 'assets/favicon.svg',    maxBytes: 2 * 1024,   desc: 'App Icon / Favicon SVG (< 2 KB)' },
  { file: 'data/data.json',        maxBytes: 4915 * 1024, desc: 'Song Database & Vectors (< 4.8 MB)' },
  { file: 'data/youtube_ids.json', maxBytes: 60 * 1024,  desc: 'YouTube Video ID Map (< 60 KB)' },
];

console.log('--- Phase 1: Individual Asset Size Budget Checks ---');

let totalPrecacheBytes = 0;

for (const item of BUDGETS) {
  const filePath = path.join(PROJECT_ROOT, item.file);
  check(`Budget: ${item.file.padEnd(23)} <= ${fmtKB(item.maxBytes)}`, () => {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${item.file}`);
    }
    const stat = fs.statSync(filePath);
    const size = stat.size;
    totalPrecacheBytes += size;
    const headroom = item.maxBytes - size;
    if (size > item.maxBytes) {
      throw new Error(`Exceeded budget: ${fmtKB(size)} > ${fmtKB(item.maxBytes)} (over by ${fmtKB(size - item.maxBytes)})`);
    }
  });
}

// --- Phase 2: Total Precache Bundle Size Budget ---
console.log('\n--- Phase 2: Aggregate Precache Bundle Budget ---');

const MAX_PRECACHE_BUNDLE = 5324 * 1024; // 5.2 MB
check(`Total Precache Bundle: ${fmtKB(totalPrecacheBytes)} <= ${fmtKB(MAX_PRECACHE_BUNDLE)}`, () => {
  if (totalPrecacheBytes > MAX_PRECACHE_BUNDLE) {
    throw new Error(`Total bundle size ${fmtKB(totalPrecacheBytes)} exceeds budget of ${fmtKB(MAX_PRECACHE_BUNDLE)}`);
  }
});

// --- Phase 3: Infrastructure Scripts Budget ---
console.log('\n--- Phase 3: Infrastructure Scripts Budget ---');

const INFRA_BUDGETS = [
  { file: 'tests/run_all.js', maxBytes: 15 * 1024, desc: 'Unified Test Runner' },
  { file: 'tests/lint.js',    maxBytes: 15 * 1024, desc: 'Zero-Dependency Linter' }
];

for (const item of INFRA_BUDGETS) {
  const filePath = path.join(PROJECT_ROOT, item.file);
  check(`Infra Budget: ${item.file.padEnd(20)} <= ${fmtKB(item.maxBytes)}`, () => {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${item.file}`);
    }
    const stat = fs.statSync(filePath);
    if (stat.size > item.maxBytes) {
      throw new Error(`Exceeded budget: ${fmtKB(stat.size)} > ${fmtKB(item.maxBytes)}`);
    }
  });
}

// --- Detailed Summary Table ---
console.log('\n' + '='.repeat(70));
console.log('   PERFORMANCE BUDGET AUDIT SUMMARY TABLE');
console.log('='.repeat(70));
console.log(
  'File'.padEnd(26) +
  'Actual Size'.padEnd(15) +
  'Budget Limit'.padEnd(16) +
  'Headroom'.padEnd(13)
);
console.log('-'.repeat(70));

for (const item of BUDGETS) {
  const stat = fs.statSync(path.join(PROJECT_ROOT, item.file));
  const actualStr = fmtKB(stat.size);
  const budgetStr = fmtKB(item.maxBytes);
  const headroomStr = fmtKB(item.maxBytes - stat.size);
  console.log(
    item.file.padEnd(26) +
    actualStr.padEnd(15) +
    budgetStr.padEnd(16) +
    headroomStr.padEnd(13)
  );
}
console.log('-'.repeat(70));
console.log(
  'Total Precache Bundle'.padEnd(26) +
  fmtKB(totalPrecacheBytes).padEnd(15) +
  fmtKB(MAX_PRECACHE_BUNDLE).padEnd(16) +
  fmtKB(MAX_PRECACHE_BUNDLE - totalPrecacheBytes).padEnd(13)
);
console.log('='.repeat(70) + '\n');

console.log(`  Total Checks  : ${totalChecks}`);
console.log(`  Passed        : ${passedChecks}`);
console.log(`  Failed        : ${failedChecks}`);
console.log(`  Status        : ${failedChecks === 0 ? 'ALL ASSETS WITHIN BUDGET (100% OK)' : 'BUDGET EXCEEDED'}`);
console.log('='.repeat(70) + '\n');

if (failedChecks > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
