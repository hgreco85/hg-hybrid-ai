# HG Hybrid AI — private when possible, connected when needed

A device-first AI assistant for field and service teams. Prompts (and optional photos) are answered **on-device by Gemini Nano in Chrome** when the model is available, and **fall back to Gemini in the cloud through Firebase AI Logic** when it is not. The UI always shows which path actually answered, as reported by the SDK.

- **Live demo:** https://hg-hybrid-ai-2026.web.app/
- **Video (≈2 min):** https://www.youtube.com/watch?v=ClVuAW-SP10
- **Devpost:** https://devpost.com/software/hg-hybrid-ai

## What it does
- One-tap example scenarios with fictional data (field report summary, empathetic customer message, action checklist), or any prompt plus an optional JPEG/PNG photo (≤5 MB).
- `Initialize on-device model` requests Gemini Nano after a user gesture and reports real availability (`available`, `downloadable`, `downloading`, `unavailable`) instead of assuming success.
- Every answer is labelled with the SDK-reported inference source (`on_device` / `in_cloud`) and response time.

## How it uses Firebase AI Logic
- `getAI(app, { backend: new GoogleAIBackend() })` + `getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE })`.
- `initializeDeviceModel()` with download progress; `generateContent()` for text and multimodal input.
- **App Check with reCAPTCHA Enterprise** protects the cloud path (no debug provider in the code). The public site key is read from `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`.
- Deployed on Firebase Hosting.

## Run locally
```bash
npm install
cp .env.example .env   # public reCAPTCHA Enterprise site key; needed for the cloud path
npm run dev
```
Without a `.env` the app still starts: a banner explains that the cloud fallback is disabled, and on-device inference works on supported Chrome builds. reCAPTCHA Enterprise keys are domain-restricted, so for cloud calls from your own origin use your own Firebase project and key.

On-device inference requires a Chrome build and hardware that support Gemini Nano (Prompt API); availability varies by device.

## Tests and build
```bash
npm test        # node --test: on-device readiness + App Check configuration (20 tests)
npm run build
```

## License
MIT — see [LICENSE](LICENSE).
