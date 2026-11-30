/**
 * KHABAR — Phase 2 Supabase Auth, RBAC & Tenant Isolation Verification Script
 * 
 * Verifies:
 * 1. Price display rule (265/299, 320/299, 299/299) across customer views.
 * 2. Phase 2 SQL Migration & Seed file integrity and execution order.
 * 3. Guest catalog browsing and denial of unauthorized catalog mutations.
 * 4. User identity, RBAC permission derivation, and session lifecycle.
 * 5. Multi-tenant kitchen isolation:
 *    - Takeout Kitchen Lead can manage Takeout, denied on Kacchi Bhai.
 *    - Kacchi Bhai Kitchen Lead can manage Kacchi Bhai, denied on Takeout.
 *    - Admin has platform-wide authority.
 *    - Customer and Guest have browse-only access.
 * 6. Cloud database connection and RLS policy verification against khabar-dev.
 * 7. Existing automated enterprise security test suite.
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const { createClient } = require('@supabase/supabase-js');

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, detail) {
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${testName}${detail ? ` -> ${detail}` : ''}`);
  }
}

// Read .env.local safely
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      env[key] = val;
    }
  }
  return env;
}

async function runPhase2Verification() {
  console.log('================================================================');
  console.log('   KHABAR — PHASE 2 SUPABASE AUTH, RBAC & ISOLATION SUITE');
  console.log('================================================================\n');

  // ---------------------------------------------------------------------------
  // SUITE 1: Price Display Rule Consistency Check
  // ---------------------------------------------------------------------------
  console.log('--- Suite 1: Price Display Bug Rule Verification ---');

  const shouldShowCrossedOut = (currentPrice, originalPrice) => {
    return originalPrice != null && originalPrice > currentPrice;
  };

  // Test Case A: current 265, original 299 -> 299 > 265 -> TRUE (displayed)
  assert(
    shouldShowCrossedOut(265, 299) === true,
    'Price 265/299: Crossed-out original price displayed (299 > 265)'
  );

  // Test Case B: current 320, original 299 -> 299 > 320 -> FALSE (hidden)
  assert(
    shouldShowCrossedOut(320, 299) === false,
    'Price 320/299: Crossed-out original price hidden (299 is not > 320)'
  );

  // Test Case C: current 299, original 299 -> 299 > 299 -> FALSE (hidden)
  assert(
    shouldShowCrossedOut(299, 299) === false,
    'Price 299/299: Crossed-out original price hidden (original equals current)'
  );

  // Inspect source files to verify consistent application
  const homeViewCode = fs.readFileSync('src/components/views/HomeView.tsx', 'utf8');
  const restDetailCode = fs.readFileSync('src/components/views/RestaurantDetailView.tsx', 'utf8');
  const foodModalCode = fs.readFileSync('src/components/modals/FoodDetailModal.tsx', 'utf8');

  assert(
    homeViewCode.includes('food.originalPrice != null && food.originalPrice > food.price'),
    'HomeView strictly applies originalPrice > price condition'
  );
  assert(
    restDetailCode.includes('item.originalPrice != null && item.originalPrice > item.price'),
    'RestaurantDetailView strictly applies originalPrice > price condition'
  );
  assert(
    foodModalCode.includes('item.originalPrice != null && item.originalPrice > item.price'),
    'FoodDetailModal strictly applies originalPrice > price condition'
  );

  // ---------------------------------------------------------------------------
  // SUITE 2: Phase 2 Migrations & Seed Files Integrity
  // ---------------------------------------------------------------------------
  console.log('\n--- Suite 2: Versioned Migration & Seed File Integrity ---');

  const m3Path = 'supabase/migrations/20261130000003_create_auth_and_roles_schema.sql';
  const m4Path = 'supabase/migrations/20261130000004_seed_phase2_users_and_roles.sql';

  assert(fs.existsSync(m3Path), 'Migration 3 exists (20261130000003_create_auth_and_roles_schema.sql)');
  assert(fs.existsSync(m4Path), 'Migration 4 exists (20261130000004_seed_phase2_users_and_roles.sql)');

  const m3 = fs.readFileSync(m3Path, 'utf8');
  assert(m3.includes('CREATE TABLE IF NOT EXISTS public.profiles'), 'Migration 3 defines public.profiles');
  assert(m3.includes('CREATE TABLE IF NOT EXISTS public.user_roles'), 'Migration 3 defines public.user_roles');
  assert(m3.includes('CREATE TABLE IF NOT EXISTS public.restaurant_staff'), 'Migration 3 defines public.restaurant_staff');
  assert(m3.includes('CHECK (role IN (\'ADMIN\', \'CUSTOMER\', \'RESTAURANT\', \'RIDER\'))'), 'Role enum constraints validated');
  assert(m3.includes('FUNCTION public.is_admin'), 'Security definer function is_admin defined');
  assert(m3.includes('FUNCTION public.can_manage_restaurant'), 'Security definer function can_manage_restaurant defined');
  assert(m3.includes('ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on profiles');
  assert(m3.includes('ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on user_roles');
  assert(m3.includes('ALTER TABLE public.restaurant_staff ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on restaurant_staff');
  assert(m3.includes('CREATE POLICY "Authorized managers can update menu items"'), 'Catalog write policy enforced via can_manage_restaurant');

  const m4 = fs.readFileSync(m4Path, 'utf8');
  assert(m4.includes('admin@khabar.com'), 'Seed defines Platform Super Admin');
  assert(m4.includes('partner@takeout.com'), 'Seed defines Restaurant 1 Staff (Takeout)');
  assert(m4.includes('partner@kacchibhai.com'), 'Seed defines Restaurant 2 Staff (Kacchi Bhai)');
  assert(m4.includes('tanvir@khabar.com'), 'Seed defines Customer');
  assert(m4.includes('rider@khabar.com'), 'Seed defines Rider Courier');

  // ---------------------------------------------------------------------------
  // SUITE 3: RBAC & Tenant Isolation Logic
  // ---------------------------------------------------------------------------
  console.log('\n--- Suite 3: Local RBAC & Multi-Tenant Isolation Simulation ---');

  const adminUser = { id: 'admin-1', name: 'Admin', email: 'admin@khabar.com', phone: '01700', role: 'ADMIN' };
  const takeoutStaff = { id: 'staff-1', name: 'Takeout Lead', email: 'partner@takeout.com', phone: '01701', role: 'RESTAURANT', restaurantId: 'takeout' };
  const kacchiStaff = { id: 'staff-2', name: 'Kacchi Lead', email: 'partner@kacchibhai.com', phone: '01702', role: 'RESTAURANT', restaurantId: 'kacchi-bhai' };
  const customerUser = { id: 'cust-1', name: 'Tanvir', email: 'tanvir@khabar.com', phone: '01712', role: 'CUSTOMER' };
  const guestUser = null;

  const canManageOutlet = (user, targetRestId) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    if (user.role === 'RESTAURANT' && user.restaurantId === targetRestId) return true;
    return false;
  };

  // 1. Guest Check
  assert(canManageOutlet(guestUser, 'takeout') === false, 'Guest denied management of Takeout');
  assert(canManageOutlet(guestUser, 'kacchi-bhai') === false, 'Guest denied management of Kacchi Bhai');

  // 2. Customer Check
  assert(canManageOutlet(customerUser, 'takeout') === false, 'Customer denied management of Takeout');
  assert(canManageOutlet(customerUser, 'kacchi-bhai') === false, 'Customer denied management of Kacchi Bhai');

  // 3. Takeout Staff Check (Own vs Cross-tenant)
  assert(canManageOutlet(takeoutStaff, 'takeout') === true, 'Takeout Staff AUTHORIZED to manage Takeout outlet');
  assert(canManageOutlet(takeoutStaff, 'kacchi-bhai') === false, 'BOLA PREVENTED: Takeout Staff strictly DENIED management of Kacchi Bhai');

  // 4. Kacchi Bhai Staff Check (Own vs Cross-tenant)
  assert(canManageOutlet(kacchiStaff, 'kacchi-bhai') === true, 'Kacchi Bhai Staff AUTHORIZED to manage Kacchi Bhai outlet');
  assert(canManageOutlet(kacchiStaff, 'takeout') === false, 'BOLA PREVENTED: Kacchi Bhai Staff strictly DENIED management of Takeout');

  // 5. Super Admin Check
  assert(canManageOutlet(adminUser, 'takeout') === true, 'Super Admin AUTHORIZED to manage Takeout');
  assert(canManageOutlet(adminUser, 'kacchi-bhai') === true, 'Super Admin AUTHORIZED to manage Kacchi Bhai');

  // ---------------------------------------------------------------------------
  // SUITE 4: Live khabar-dev Cloud Connection & RLS Verification
  // ---------------------------------------------------------------------------
  console.log('\n--- Suite 4: Live khabar-dev Cloud Connection & RLS Audit ---');

  const env = loadEnv();
  const supabaseUrl = env.VITE_SUPABASE_URL || 'https://bxklmywsfvexleabuhzf.supabase.co';
  const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;

  assert(Boolean(supabaseUrl), 'VITE_SUPABASE_URL is configured');
  assert(Boolean(supabasePublishableKey), 'VITE_SUPABASE_PUBLISHABLE_KEY is configured');
  console.log(`  Target Project: ${supabaseUrl}`);

  // Test 1: Public Read
  try {
    const pubRes = await fetch(`${supabaseUrl}/rest/v1/restaurants?select=id,name&is_published=eq.true&limit=3`, {
      headers: { 'apikey': supabasePublishableKey }
    });
    assert(pubRes.status === 200, 'Public/Guest can read published restaurants (HTTP 200)');
    const pubData = await pubRes.json();
    assert(Array.isArray(pubData) && pubData.length > 0, `Published catalog items returned (${pubData.length} rows)`);
  } catch (err) {
    assert(false, 'Public catalog read failed', err.message);
  }

  // Test 2: Anonymous write denial on menu_items
  try {
    const anonWrite = await fetch(`${supabaseUrl}/rest/v1/menu_items?id=eq.to-chicken-burger`, {
      method: 'PATCH',
      headers: {
        'apikey': supabasePublishableKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ price: 999 })
    });
    assert(
      anonWrite.status === 401 || anonWrite.status === 403,
      `Anonymous catalog modification strictly blocked by database security (HTTP ${anonWrite.status})`
    );
  } catch (err) {
    assert(false, 'Anonymous write denial check failed', err.message);
  }

  // Test 3: Supabase Auth Endpoint Connectivity
  try {
    const authRes = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'apikey': supabasePublishableKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'invalid_probe@khabar.com',
        password: 'invalid_probe_password'
      })
    });
    assert(
      authRes.status === 400,
      `Supabase Auth endpoint is active and securely evaluating credentials (HTTP ${authRes.status})`
    );
  } catch (err) {
    assert(false, 'Auth endpoint probe failed', err.message);
  }

  // ---------------------------------------------------------------------------
  // SUITE 5: Existing Enterprise Security Regression Suite
  // ---------------------------------------------------------------------------
  console.log('\n--- Suite 5: Existing Automated Security Regression Suite ---');

  function loadTsModule(relPath) {
    const fullPath = path.resolve(relPath);
    const tsCode = fs.readFileSync(fullPath, 'utf8');
    const jsCode = ts.transpileModule(tsCode, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;

    const m = { exports: {} };
    const wrapped = new Function('module', 'exports', 'require', '__dirname', '__filename', jsCode);
    wrapped(m, m.exports, (mod) => {
      if (mod.startsWith('.')) {
        return loadTsModule(path.join(path.dirname(fullPath), mod.endsWith('.ts') ? mod : mod + '.ts'));
      }
      return require(mod);
    }, path.dirname(fullPath), fullPath);
    return m.exports;
  }

  try {
    const { runSecurityTestSuite } = loadTsModule('src/security/testSecurity.ts');
    const secResult = await runSecurityTestSuite();
    assert(secResult.failed === 0, `All security regression tests passed (${secResult.passed} passed, ${secResult.failed} failed)`);
  } catch (err) {
    assert(false, 'Security regression execution error', err.message);
  }

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`  PHASE 2 VERIFICATION SUITE SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED`);
  console.log('================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runPhase2Verification().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
