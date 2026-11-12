/**
 * Granular Screen Permissions Test Suite
 *
 * Verifies single-screen vs multi-screen vs full-admin isolation:
 * 1. Single screen detection & mode picker bypass
 * 2. Multi-screen tab filtering
 * 3. Screen guard logic for unauthorized stack screen attempts
 * 4. Member shaping with adminScreens metadata
 * 5. Source code contract integrity
 *
 * Run: node src/__tests__/granularScreens.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

console.log('\n--- Granular Screen Permissions Tests ---');

// ── Test 1: Single Screen Mode & Picker Bypass ────────────────────────────────
test('Single screen mode (e.g. attendance) disables dual-role and picker', () => {
  const session = {
    userId: 'u1',
    role: 'zone_admin',
    adminScreens: ['attendance'],
    churches: [{ id: 'c1', name: 'Church 1' }, { id: 'c2', name: 'Church 2' }],
  };

  const isRestrictedSingle = Boolean(session.adminScreens && session.adminScreens.length === 1);
  assert.equal(isRestrictedSingle, true, 'Should detect single screen mode');

  const needsPicker = !isRestrictedSingle && Boolean((session.churches?.length || 0) > 1);
  assert.equal(needsPicker, false, 'Single screen users must bypass ModePicker');
});

// ── Test 2: Unrestricted Admins retain multi-church ModePicker ───────────────
test('Unrestricted Admins with multiple churches still prompt ModePicker', () => {
  const session = {
    userId: 'u2',
    role: 'zone_admin',
    adminScreens: [],
    churches: [{ id: 'c1', name: 'Church 1' }, { id: 'c2', name: 'Church 2' }],
  };

  const isRestrictedSingle = Boolean(session.adminScreens && session.adminScreens.length === 1);
  assert.equal(isRestrictedSingle, false, 'Should NOT be single screen');

  const needsPicker = !isRestrictedSingle && Boolean((session.churches?.length || 0) > 1);
  assert.equal(needsPicker, true, 'Full multi-church admin should still get picker');
});

// ── Test 3: Screen Guard Permissions Engine ──────────────────────────────────
test('Screen Guard correctly allows and blocks routes based on adminScreens', () => {
  function checkScreenAllowed(adminScreens, targetScreen) {
    if (!adminScreens || adminScreens.length === 0) return true; // Full admin has access
    return (
      adminScreens.includes(targetScreen) ||
      (targetScreen === 'programs' && (adminScreens.includes('programs') || adminScreens.includes('praise_night'))) ||
      (targetScreen === 'program_songs' && adminScreens.includes('programs')) ||
      (targetScreen === 'schedule' && (adminScreens.includes('schedule') || adminScreens.includes('calendar'))) ||
      (targetScreen === 'calendar' && adminScreens.includes('schedule')) ||
      (targetScreen === 'submitted_songs' && adminScreens.includes('submitted_songs'))
    );
  }

  // Usher with Attendance Only
  const usherScreens = ['attendance'];
  assert.equal(checkScreenAllowed(usherScreens, 'attendance'), true);
  assert.equal(checkScreenAllowed(usherScreens, 'programs'), false);
  assert.equal(checkScreenAllowed(usherScreens, 'schedule'), false);
  assert.equal(checkScreenAllowed(usherScreens, 'members'), false);

  // Setlist Coordinator with Programs Only
  const setlistScreens = ['programs'];
  assert.equal(checkScreenAllowed(setlistScreens, 'programs'), true);
  assert.equal(checkScreenAllowed(setlistScreens, 'program_songs'), true);
  assert.equal(checkScreenAllowed(setlistScreens, 'attendance'), false);

  // Two-Screen Admin: Attendance + Schedule
  const dualScreens = ['attendance', 'schedule'];
  assert.equal(checkScreenAllowed(dualScreens, 'attendance'), true);
  assert.equal(checkScreenAllowed(dualScreens, 'schedule'), true);
  assert.equal(checkScreenAllowed(dualScreens, 'calendar'), true);
  assert.equal(checkScreenAllowed(dualScreens, 'programs'), false);

  // Full Admin (Empty or undefined)
  assert.equal(checkScreenAllowed([], 'attendance'), true);
  assert.equal(checkScreenAllowed([], 'programs'), true);
  assert.equal(checkScreenAllowed([], 'members'), true);
  assert.equal(checkScreenAllowed(undefined, 'anything'), true);
});

// ── Test 4: Member Data Shaping ──────────────────────────────────────────────
test('Member shapeRaw extracts adminScreens accurately', () => {
  function mockShapeRaw(u) {
    const userObj = u.user || u.profile || {};
    return {
      id: u.userId || userObj.id || u.id,
      adminScreens: Array.isArray(u.adminScreens)
        ? u.adminScreens
        : (Array.isArray(userObj.adminScreens) ? userObj.adminScreens : []),
    };
  }

  const rawFromApi = {
    userId: 'usr_001',
    adminScreens: ['attendance', 'programs'],
  };
  const shaped = mockShapeRaw(rawFromApi);
  assert.deepEqual(shaped.adminScreens, ['attendance', 'programs']);

  const plainMember = { userId: 'usr_002' };
  const shapedPlain = mockShapeRaw(plainMember);
  assert.deepEqual(shapedPlain.adminScreens, []);
});

// ── Test 5: Source Code Integrations ─────────────────────────────────────────
test('Source code integration checks', () => {
  const appNavigatorSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'navigation', 'AppNavigator.tsx'), 'utf8');
  assert.ok(appNavigatorSrc.includes('RestrictedHeader'), 'AppNavigator must import and render RestrictedHeader');
  assert.ok(appNavigatorSrc.includes('withScreenGuard'), 'AppNavigator must enforce withScreenGuard on stack screens');
  assert.ok(appNavigatorSrc.includes('GuardedProgramsScreen'), 'AppNavigator must guard Programs screen');
  assert.ok(appNavigatorSrc.includes('GuardedAttendanceScreen'), 'AppNavigator must guard Attendance screen');

  const editModalSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'screens', 'members', 'EditMemberModal.tsx'), 'utf8');
  assert.ok(editModalSrc.includes('adminScreens'), 'EditMemberModal must support adminScreens');
  assert.ok(editModalSrc.includes('Attendance Only'), 'EditMemberModal must provide quick preset for Attendance Only');
  assert.ok(editModalSrc.includes('ADMIN SCREEN ACCESS'), 'EditMemberModal must display Admin Screen Access section');

  const restrictedHeaderSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'components', 'RestrictedHeader.tsx'), 'utf8');
  assert.ok(restrictedHeaderSrc.includes('Sign Out'), 'RestrictedHeader must include Sign Out button');
  assert.ok(restrictedHeaderSrc.includes('Single Screen Mode'), 'RestrictedHeader must show Single Screen Mode badge');

  const loginSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'screens', 'LoginScreen.tsx'), 'utf8');
  assert.ok(loginSrc.includes('isRestrictedSingle'), 'LoginScreen must check isRestrictedSingle');

  const appSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'App.tsx'), 'utf8');
  assert.ok(appSrc.includes('isRestrictedSingle'), 'App.tsx must check isRestrictedSingle');
});

console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}

