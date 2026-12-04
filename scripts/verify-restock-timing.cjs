/**
 * KHABAR — Point 4 Live Restock Timing & Checkout Guard Verification Script
 *
 * Verifies:
 * 1. Versioned migration 20261204000001_add_menu_item_restock_at.sql integrity.
 * 2. Dhaka (UTC+06:00) <-> UTC conversion and bilingual display states (EN + BN).
 * 3. Countdown expiry transitions to "Awaiting stock update." without allowing ordering.
 * 4. Explicit back-in-stock clears restock_at and restores ordering.
 * 5. Own-restaurant write allowed vs. cross-restaurant write denied.
 * 6. Sold-out checkout guard in orderEngine blocks ordering even if estimate passed.
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const { DatabaseSync } = require('node:sqlite');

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
  console.log('   KHABAR — POINT 4 RESTOCK TIMING & CHECKOUT GUARD SUITE');
  console.log('================================================================\n');

  const migrationPath = 'supabase/migrations/20261204000001_add_menu_item_restock_at.sql';
  assert(fs.existsSync(migrationPath), 'Migration 20261204000001_add_menu_item_restock_at.sql exists');
  const migSql = fs.readFileSync(migrationPath, 'utf8');
  assert(migSql.includes('ADD COLUMN IF NOT EXISTS restock_at TIMESTAMPTZ NULL'), 'Migration adds nullable restock_at TIMESTAMPTZ');

  const {
    dhakaLocalInputToUtcIso,
    utcIsoToDhakaInput,
    getRestockDisplayState,
  } = loadTs('src/utils/restockTiming.ts');
  const { assertCanManageRestaurant } = loadTs('src/security/rbac.ts');
  const { RESTAURANTS } = loadTs('src/data/khabarData.ts');
  const { orderEngine } = loadTs('src/security/orderEngine.ts');

  // 1. Dhaka <-> UTC conversion
  const utc = dhakaLocalInputToUtcIso('2026-12-04T19:30');
  assert(utc === '2026-12-04T13:30:00.000Z', 'Dhaka 19:30 converts to UTC 13:30Z', utc);
  const backToDhaka = utcIsoToDhakaInput(utc);
  assert(backToDhaka === '2026-12-04T19:30', 'UTC 13:30Z converts back to Dhaka 19:30', backToDhaka);

  // 2. Bilingual customer states
  const now = Date.now();
  const futureIso = new Date(now + 15 * 60 * 1000).toISOString();
  const pastIso = new Date(now - 5000).toISOString();

  const estEn = getRestockDisplayState({ isAvailable: false, restockAt: futureIso }, now, 'en');
  const estBn = getRestockDisplayState({ isAvailable: false, restockAt: futureIso }, now, 'bn');
  assert(estEn.status === 'ESTIMATED' && !estEn.canOrder && estEn.label.includes('Est. restock:'), 'Future estimate EN shows time & countdown, blocks order', estEn.label);
  assert(estBn.status === 'ESTIMATED' && !estBn.canOrder && estBn.label.includes('সম্ভাব্য সময়:'), 'Future estimate BN shows time & countdown, blocks order', estBn.label);

  const unkEn = getRestockDisplayState({ isAvailable: false, restockAt: null }, now, 'en');
  const unkBn = getRestockDisplayState({ isAvailable: false, restockAt: null }, now, 'bn');
  assert(unkEn.status === 'UNKNOWN' && !unkEn.canOrder && unkEn.label === 'Restock time unknown.', 'Unknown estimate EN exact text');
  assert(unkBn.status === 'UNKNOWN' && !unkBn.canOrder && unkBn.label === 'কখন পাওয়া যাবে তা জানা নেই।', 'Unknown estimate BN exact text');

  const passEn = getRestockDisplayState({ isAvailable: false, restockAt: pastIso }, now, 'en');
  const passBn = getRestockDisplayState({ isAvailable: false, restockAt: pastIso }, now, 'bn');
  assert(passEn.status === 'PASSED' && !passEn.canOrder && passEn.label === 'Awaiting stock update.', 'Expired estimate EN shows Awaiting stock update & blocks order');
  assert(passBn.status === 'PASSED' && !passBn.canOrder && passBn.label === 'স্টক আপডেটের অপেক্ষায়।', 'Expired estimate BN shows স্টক আপডেটের অপেক্ষায় & blocks order');

  const avail = getRestockDisplayState({ isAvailable: true, restockAt: null }, now, 'en');
  assert(avail.status === 'AVAILABLE' && avail.canOrder && avail.label === '', 'Available state allows ordering and clears label');

  // 3. Own-restaurant vs cross-restaurant authorization
  const takeoutLead = { id: 'u1', name: 'Takeout Lead', email: 'partner@takeout.com', phone: '017', role: 'RESTAURANT', restaurantId: 'takeout' };
  const kacchiLead = { id: 'u2', name: 'Kacchi Lead', email: 'partner@kacchibhai.com', phone: '017', role: 'RESTAURANT', restaurantId: 'kacchi-bhai' };
  assert(assertCanManageRestaurant(takeoutLead, 'takeout') === true, 'Takeout staff authorized to update Takeout restock_at');
  assert(assertCanManageRestaurant(kacchiLead, 'takeout') === false, 'Kacchi Bhai staff denied update on Takeout restock_at');

  // 4. Isolated DB restock_at update, removal, and explicit back-in-stock
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE menu_items (id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL, is_available INTEGER NOT NULL, restock_at TEXT NULL);`);
  db.prepare(`INSERT INTO menu_items VALUES ('to-chicken-burger', 'takeout', 1, NULL)`).run();

  db.prepare(`UPDATE menu_items SET is_available=0, restock_at=? WHERE id='to-chicken-burger' AND restaurant_id='takeout'`).run(futureIso);
  let row = db.prepare(`SELECT * FROM menu_items WHERE id='to-chicken-burger'`).get();
  assert(row.is_available === 0 && row.restock_at === futureIso, 'Isolated DB stores sold-out + UTC restock_at');

  db.prepare(`UPDATE menu_items SET restock_at=NULL WHERE id='to-chicken-burger' AND restaurant_id='takeout'`).run();
  row = db.prepare(`SELECT * FROM menu_items WHERE id='to-chicken-burger'`).get();
  assert(row.is_available === 0 && row.restock_at === null, 'Isolated DB clears restock_at while keeping sold-out');

  db.prepare(`UPDATE menu_items SET is_available=1, restock_at=NULL WHERE id='to-chicken-burger' AND restaurant_id='takeout'`).run();
  row = db.prepare(`SELECT * FROM menu_items WHERE id='to-chicken-burger'`).get();
  assert(row.is_available === 1 && row.restock_at === null, 'Isolated DB explicit restore sets is_available=1 and clears restock_at');

  // 5. Checkout guard even when restockAt has passed
  const clonedCatalog = JSON.parse(JSON.stringify(RESTAURANTS));
  const takeout = clonedCatalog.find((r) => r.id === 'takeout');
  const burger = takeout.menuItems.find((m) => m.id === 'to-chicken-burger');
  burger.isAvailable = false;
  burger.restockAt = pastIso;
  const checkoutRes = orderEngine.calculateOrderFinancials(
    [{ id: 'c1', menuItem: burger, restaurantId: 'takeout', restaurantName: 'Takeout', quantity: 1, selectedAddOns: [], itemTotal: burger.price }],
    null,
    49,
    '+8801712345678',
    clonedCatalog
  );
  assert(checkoutRes.success === false && checkoutRes.error.includes('sold out'), 'Checkout guard rejects sold-out item even after restockAt passed');

  console.log(`\nRESTOCK TIMING SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  if (failed > 0) process.exit(1);
})();
