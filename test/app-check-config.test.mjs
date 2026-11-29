import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveAppCheck } from '../src/app-check-config.mjs';

test('enabled with enterprise key', () => {
  const r = resolveAppCheck({ VITE_RECAPTCHA_ENTERPRISE_SITE_KEY: ' key-123 ' });
  assert.deepEqual(r, { enabled: true, siteKey: 'key-123', message: '' });
});
test('falls back to v3 variable name', () => {
  assert.equal(resolveAppCheck({ VITE_RECAPTCHA_V3_SITE_KEY: 'k' }).siteKey, 'k');
});
test('missing key in dev: disabled with actionable message, no throw', () => {
  const r = resolveAppCheck({ DEV: true });
  assert.equal(r.enabled, false);
  assert.match(r.message, /\.env\.example/);
});
test('missing key in prod build: disabled, on-device still advertised', () => {
  const r = resolveAppCheck({ DEV: false });
  assert.equal(r.enabled, false);
  assert.match(r.message, /On-device inference still works/);
});
test('firebase.js never throws on missing key and never uses a debug provider/token', () => {
  const src = readFileSync(new URL('../src/firebase.js', import.meta.url), 'utf8');
  assert.ok(!/throw new Error\('Missing VITE_RECAPTCHA/.test(src));
  assert.ok(!/FIREBASE_APPCHECK_DEBUG_TOKEN\s*=/.test(src));
  assert.ok(!/CustomProvider|ReCaptchaV3Provider\(['"]6LeIxAc/.test(src));
  assert.match(src, /ReCaptchaEnterpriseProvider\(appCheckState\.siteKey\)/);
});
import { friendlyGenerateError } from '../src/app-check-config.mjs';
test('App Check 401 is explained, not dumped raw', () => {
  const m = friendlyGenerateError(new Error('AI: Error fetching ...: [401 ] Firebase App Check token is invalid. (AI/fetch-error)'));
  assert.match(m, /App Check/); assert.ok(!m.includes('fetch-error'));
});
test('network failure is explained; other errors keep their text', () => {
  assert.match(friendlyGenerateError(new TypeError('Failed to fetch')), /No network/);
  assert.equal(friendlyGenerateError(new Error('quota exceeded')), 'Error: quota exceeded');
});
