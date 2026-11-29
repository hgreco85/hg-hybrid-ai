/**
 * Decide how App Check is configured from Vite env values.
 *
 * A missing site key must not crash the page: the on-device path does not need
 * App Check, and Firebase enforces App Check server-side for cloud calls, so a
 * client without a key is simply rejected by the cloud backend. We surface the
 * misconfiguration in the UI instead of throwing at import time.
 */
export function resolveAppCheck(env = {}) {
  const siteKey = String(env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY || env.VITE_RECAPTCHA_V3_SITE_KEY || '').trim();
  if (siteKey) return { enabled: true, siteKey, message: '' };
  return {
    enabled: false,
    siteKey: '',
    message: env.DEV
      ? 'Local dev: no reCAPTCHA Enterprise site key set (VITE_RECAPTCHA_ENTERPRISE_SITE_KEY). On-device inference works; cloud fallback will be rejected while App Check is enforced. Copy .env.example to .env to enable it.'
      : 'Cloud fallback is not configured on this deployment (missing App Check site key). On-device inference still works.',
  };
}
