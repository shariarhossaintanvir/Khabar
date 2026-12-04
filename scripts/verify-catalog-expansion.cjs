/**
 * KHABAR — Point 3 Catalog Expansion & Idempotent Import Verification Script
 *
 * Uses Node 24 built-in `node:sqlite` as an isolated local test database
 * (keeping khabar-dev and live production untouched) to verify:
 * 1. Before/after dish count (16 canonical -> 206 total distinct dishes).
 * 2. Idempotent import run TWICE produces zero duplicates.
 * 3. Foreign keys, category links, English/Bangla translations, images, and prices.
 * 4. Search & catalog integrity across all 206 dishes.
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

function runImport(db, restaurants) {
  const upsertRest = db.prepare(`
    INSERT INTO restaurants (id, name, bengali_name, logo, cover_image, rating, reviews_count, delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery, is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name, bengali_name=excluded.bengali_name, display_order=excluded.display_order
  `);

  const upsertCat = db.prepare(`
    INSERT INTO menu_categories (id, restaurant_id, name, bengali_name, display_order)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name, display_order=excluded.display_order
  `);

  const upsertItem = db.prepare(`
    INSERT INTO menu_items (id, restaurant_id, category_id, category, name, bengali_name, description, price, original_price, image, rating, reviews_count, is_popular, is_spicy, is_veg, is_available, display_order, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(id) DO UPDATE SET
      restaurant_id=excluded.restaurant_id,
      category_id=excluded.category_id,
      category=excluded.category,
      name=excluded.name,
      bengali_name=excluded.bengali_name,
      description=excluded.description,
      price=excluded.price,
      image=excluded.image,
      is_available=excluded.is_available,
      display_order=excluded.display_order
  `);

  const upsertSize = db.prepare(`
    INSERT INTO menu_item_sizes (id, menu_item_id, size_id, name, extra_price, display_order)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name, extra_price=excluded.extra_price
  `);

  const upsertAddon = db.prepare(`
    INSERT INTO menu_item_addons (id, menu_item_id, addon_id, name, price, display_order)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name, price=excluded.price
  `);

  db.exec('BEGIN');
  try {
    restaurants.forEach((r, rIdx) => {
      upsertRest.run(
        r.id, r.name, r.bengaliName, r.logo, r.coverImage, r.rating, r.reviewsCount,
        r.deliveryTime, r.deliveryFee, r.minimumOrder, r.distance, r.offerText || null,
        r.freeDelivery ? 1 : 0, r.isFeatured ? 1 : 0, r.isPopular ? 1 : 0, r.isOpen ? 1 : 0,
        r.address, r.openingHours, r.aboutText, rIdx + 1
      );

      const catIdMap = new Map();
      r.menuCategories.forEach((catName, cIdx) => {
        const catId = `${r.id}::cat::${cIdx + 1}`;
        catIdMap.set(catName, catId);
        upsertCat.run(catId, r.id, catName, catName, cIdx + 1);
      });

      r.menuItems.forEach((item, iIdx) => {
        const catId = catIdMap.get(item.category) || null;
        upsertItem.run(
          item.id, r.id, catId, item.category, item.name, item.bengaliName, item.description,
          item.price, item.originalPrice ?? null, item.image, item.rating ?? 4.7, item.reviewsCount ?? 45,
          item.isPopular ? 1 : 0, item.isSpicy ? 1 : 0, item.isVeg ? 1 : 0,
          item.isAvailable !== false ? 1 : 0, iIdx + 1
        );

        (item.sizes || []).forEach((s, sIdx) => {
          upsertSize.run(`${item.id}::size::${s.id}`, item.id, s.id, s.name, s.extraPrice, sIdx + 1);
        });
        (item.addOns || []).forEach((a, aIdx) => {
          upsertAddon.run(`${item.id}::addon::${a.id}`, item.id, a.id, a.name, a.price, aIdx + 1);
        });
      });
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

(() => {
  console.log('================================================================');
  console.log('   KHABAR — POINT 3 CATALOG EXPANSION & ISOLATED IMPORT CHECK');
  console.log('================================================================\n');

  const { RESTAURANTS } = loadTs('src/data/khabarData.ts');
  const { searchKhabarCatalog } = loadTs('src/utils/searchCatalog.ts');

  const allItems = RESTAURANTS.flatMap((r) => r.menuItems);
  const canonicalItems = allItems.filter((m) => m.dataOrigin !== 'sample');
  const sampleItems = allItems.filter((m) => m.dataOrigin === 'sample');
  const distinctIds = new Set(allItems.map((m) => m.id));

  console.log(`Canonical (existing) dishes: ${canonicalItems.length}`);
  console.log(`Sample (expansion) dishes:   ${sampleItems.length}`);
  console.log(`Total distinct dishes:       ${distinctIds.size}\n`);

  assert(canonicalItems.length === 16, 'Preserved all 16 existing canonical dishes');
  assert(distinctIds.size >= 200, 'Total distinct dishes >= 200', `${distinctIds.size} dishes`);
  assert(distinctIds.size === allItems.length, 'Zero duplicate dish IDs in catalog');

  // Check translations, images, prices, valid restaurant & category links
  const restIds = new Set(RESTAURANTS.map((r) => r.id));
  const missingBn = allItems.filter((m) => !m.bengaliName || !m.bengaliName.trim());
  const missingEn = allItems.filter((m) => !m.name || !m.name.trim());
  const missingDesc = allItems.filter((m) => !m.description || !m.description.trim());
  const missingImg = allItems.filter((m) => !m.image || !m.image.startsWith('https://'));
  const invalidPrice = allItems.filter((m) => typeof m.price !== 'number' || m.price < 0);
  const invalidRest = allItems.filter((m) => !restIds.has(m.restaurantId));
  const invalidCat = RESTAURANTS.flatMap((r) => {
    const cats = new Set(r.menuCategories);
    return r.menuItems.filter((m) => !cats.has(m.category));
  });

  assert(missingEn.length === 0, 'All dishes have English names');
  assert(missingBn.length === 0, 'All dishes have Bangla translations');
  assert(missingDesc.length === 0, 'All dishes have descriptions');
  assert(missingImg.length === 0, 'All dishes have valid image URLs');
  assert(invalidPrice.length === 0, 'All dishes have valid non-negative BDT prices');
  assert(invalidRest.length === 0, 'All dishes reference valid restaurants');
  assert(invalidCat.length === 0, 'All dishes reference valid restaurant categories');
  assert(fs.existsSync('supabase/seed_catalog_expansion.sql'), 'Idempotent SQL file supabase/seed_catalog_expansion.sql exists');

  // Isolated SQLite DB + 2x idempotent import
  const db = new DatabaseSync(':memory:');
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE restaurants (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, bengali_name TEXT NOT NULL, logo TEXT NOT NULL,
      cover_image TEXT NOT NULL, rating REAL NOT NULL, reviews_count INTEGER NOT NULL,
      delivery_time TEXT NOT NULL, delivery_fee REAL NOT NULL, minimum_order REAL NOT NULL,
      distance TEXT NOT NULL, offer_text TEXT, free_delivery INTEGER NOT NULL,
      is_featured INTEGER NOT NULL, is_popular INTEGER NOT NULL, is_open INTEGER NOT NULL,
      address TEXT NOT NULL, opening_hours TEXT NOT NULL, about_text TEXT NOT NULL,
      display_order INTEGER NOT NULL, is_published INTEGER NOT NULL
    );
    CREATE TABLE menu_categories (
      id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      name TEXT NOT NULL, bengali_name TEXT NOT NULL, display_order INTEGER NOT NULL,
      UNIQUE(restaurant_id, name)
    );
    CREATE TABLE menu_items (
      id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      category_id TEXT REFERENCES menu_categories(id) ON DELETE SET NULL,
      category TEXT NOT NULL, name TEXT NOT NULL, bengali_name TEXT NOT NULL,
      description TEXT NOT NULL, price REAL NOT NULL CHECK (price >= 0),
      original_price REAL, image TEXT NOT NULL, rating REAL, reviews_count INTEGER,
      is_popular INTEGER NOT NULL, is_spicy INTEGER NOT NULL, is_veg INTEGER NOT NULL,
      is_available INTEGER NOT NULL, display_order INTEGER NOT NULL, is_published INTEGER NOT NULL
    );
    CREATE TABLE menu_item_sizes (
      id TEXT PRIMARY KEY, menu_item_id TEXT NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
      size_id TEXT NOT NULL, name TEXT NOT NULL, extra_price REAL NOT NULL, display_order INTEGER NOT NULL
    );
    CREATE TABLE menu_item_addons (
      id TEXT PRIMARY KEY, menu_item_id TEXT NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
      addon_id TEXT NOT NULL, name TEXT NOT NULL, price REAL NOT NULL, display_order INTEGER NOT NULL
    );
  `);

  runImport(db, RESTAURANTS);
  const run1Count = db.prepare('SELECT COUNT(*) AS c FROM menu_items').get().c;
  const run1Orphans = db.prepare('SELECT COUNT(*) AS c FROM menu_items WHERE category_id IS NULL').get().c;

  runImport(db, RESTAURANTS);
  const run2Count = db.prepare('SELECT COUNT(*) AS c FROM menu_items').get().c;
  const restCount = db.prepare('SELECT COUNT(*) AS c FROM restaurants').get().c;
  const catCount = db.prepare('SELECT COUNT(*) AS c FROM menu_categories').get().c;

  assert(run1Count === 206, 'Isolated DB Run 1 imported all 206 dishes', `${run1Count}`);
  assert(run1Orphans === 0, 'Isolated DB Run 1 has zero orphan category links');
  assert(run2Count === run1Count, 'Isolated DB Run 2 is idempotent (0 duplicates added)', `run1=${run1Count}, run2=${run2Count}`);
  assert(restCount === 10 && catCount === 46, 'Restaurants (10) and categories (46) intact', `rest=${restCount}, cat=${catCount}`);

  // Search check across 206 dishes
  const burgSearch = searchKhabarCatalog(RESTAURANTS, 'burg', { dishes: 500, restaurants: 50 });
  const bnSearch = searchKhabarCatalog(RESTAURANTS, 'বার্গ', { dishes: 500, restaurants: 50 });
  const faloodaSearch = searchKhabarCatalog(RESTAURANTS, 'falooda', { dishes: 500, restaurants: 50 });
  assert(burgSearch.totalDishes >= 10, 'Expanded catalog returns >= 10 burger dishes for "burg"', `${burgSearch.totalDishes}`);
  assert(bnSearch.totalDishes >= 10, 'Expanded catalog returns >= 10 Bangla burger dishes for "বার্গ"', `${bnSearch.totalDishes}`);
  assert(faloodaSearch.totalDishes >= 1, 'Expanded catalog finds new sample dish "falooda"', `${faloodaSearch.totalDishes}`);

  console.log(`\nCATALOG EXPANSION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  if (failed > 0) process.exit(1);
})();
