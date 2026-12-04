/**
 * KHABAR — Point 5 Top Restaurants Deterministic Ranking Verification
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

function loadTs(rel) {
  const full = path.resolve(rel);
  const code = fs.readFileSync(full, 'utf8');
  const js = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const m = { exports: {} };
  new Function('module', 'exports', 'require', js)(m, m.exports, (mod) =>
    mod.startsWith('.') ? loadTs(path.join(path.dirname(full), mod + '.ts')) : require(mod)
  );
  return m.exports;
}

let passed = 0;
let failed = 0;
function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}${detail ? ' -> ' + detail : ''}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${label}${detail ? ' -> ' + detail : ''}`);
  }
}

(() => {
  console.log('================================================================');
  console.log('   KHABAR — POINT 5 TOP RESTAURANTS RANKING SUITE');
  console.log('================================================================\n');

  const { RESTAURANTS } = loadTs('src/data/khabarData.ts');
  const {
    TOP_RESTAURANTS_MIN_REVIEWS,
    rankTopRestaurants,
  } = loadTs('src/utils/topRestaurants.ts');

  assert(TOP_RESTAURANTS_MIN_REVIEWS === 5, 'Named minimum review threshold is 5');

  // 1. No verified aggregates -> empty (never falls back to demo ratings)
  assert(rankTopRestaurants(RESTAURANTS, []).length === 0, 'Empty verified aggregates returns []');
  assert(rankTopRestaurants(RESTAURANTS, null).length === 0, 'Null verified aggregates returns []');

  // 2. Single 5-star review cannot qualify or rank #1
  const belowMin = rankTopRestaurants(RESTAURANTS, [
    { restaurantId: 'chillox', averageRating: 5.0, reviewCount: 1 },
    { restaurantId: 'takeout', averageRating: 4.9, reviewCount: 4 },
  ]);
  assert(belowMin.length === 0, 'Restaurants below minimum review threshold (1 & 4 reviews) are excluded');

  // 3. Weighted rating beats small sample 5-star (5 reviews vs 50 reviews)
  const weighted = rankTopRestaurants(RESTAURANTS, [
    { restaurantId: 'chillox', averageRating: 5.0, reviewCount: 1 }, // excluded (< 5)
    { restaurantId: 'takeout', averageRating: 4.9, reviewCount: 5 }, // weighted pulled toward prior
    { restaurantId: 'kacchi-bhai', averageRating: 4.85, reviewCount: 60 },
    { restaurantId: 'sultans-dine', averageRating: 4.6, reviewCount: 30 },
  ]);
  assert(weighted.length === 3, 'Only 3 qualifying restaurants returned (chillox excluded)', weighted.map(w => w.restaurant.id).join(', '));
  assert(weighted[0].restaurant.id === 'kacchi-bhai', 'Higher volume 4.85 (60 reviews) outranks 4.90 (5 reviews) via Bayesian weighted score', weighted.map(w => `${w.restaurant.id}:${w.weightedScore.toFixed(4)}`).join(' | '));

  // 4. Deterministic tie-breakers: exact same rating & reviewCount -> ID ascending
  const ties = rankTopRestaurants(RESTAURANTS, [
    { restaurantId: 'takeout', averageRating: 4.8, reviewCount: 20 },
    { restaurantId: 'kacchi-bhai', averageRating: 4.8, reviewCount: 20 },
    { restaurantId: 'chillox', averageRating: 4.8, reviewCount: 20 },
  ]);
  assert(
    ties.map((t) => t.restaurant.id).join(',') === 'chillox,kacchi-bhai,takeout',
    'Equal weighted score & review count breaks ties deterministically by restaurant ID ascending',
    ties.map((t) => t.restaurant.id).join(',')
  );

  // 5. Unpublished restaurants excluded
  const withUnpublished = RESTAURANTS.map((r) =>
    r.id === 'kacchi-bhai' ? { ...r, isPublished: false } : r
  );
  const pubFiltered = rankTopRestaurants(withUnpublished, [
    { restaurantId: 'kacchi-bhai', averageRating: 5.0, reviewCount: 100 },
    { restaurantId: 'takeout', averageRating: 4.7, reviewCount: 20 },
    { restaurantId: 'chillox', averageRating: 4.6, reviewCount: 20, isPublished: false },
  ]);
  assert(
    pubFiltered.length === 1 && pubFiltered[0].restaurant.id === 'takeout',
    'Unpublished restaurants excluded via both restaurant.isPublished and aggregate.isPublished'
  );

  console.log(`\nTOP RESTAURANTS SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  if (failed > 0) process.exit(1);
})();
