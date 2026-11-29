import { resolveAppCheck } from './app-check-config.mjs';
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from 'firebase/ai';

const firebaseConfig = {
  apiKey: 'AIzaSyAtoxAn3P70hMuIdXDy509O8WUc5I7YyOE',
  authDomain: 'hg-hybrid-ai-2026.firebaseapp.com',
  projectId: 'hg-hybrid-ai-2026',
  storageBucket: 'hg-hybrid-ai-2026.firebasestorage.app',
  messagingSenderId: '769768787214',
  appId: '1:769768787214:web:6187158de8e2be9ea75b5f',
};

export const firebaseApp = initializeApp(firebaseConfig);

// App Check uses the real reCAPTCHA Enterprise provider (no debug provider, no debug token).
// The site key is public and is read from VITE_RECAPTCHA_ENTERPRISE_SITE_KEY (see .env.example).
// A missing key is reported in the UI instead of crashing the page (see app-check-config.mjs).
export const appCheckState = resolveAppCheck(import.meta.env);
if (appCheckState.enabled) {
  initializeAppCheck(firebaseApp, {
    provider: new ReCaptchaEnterpriseProvider(appCheckState.siteKey),
    isTokenAutoRefreshEnabled: true,
  });
} else {
  console.warn(appCheckState.message);
}

const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });

export const model = getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE });

export async function initDeviceModel(onProgress) {
  return model.initializeDeviceModel((progress) => {
    if (onProgress) onProgress(progress);
  });
}

export async function generate(prompt, imageFile) {
  let parts = [prompt];
  if (imageFile) {
    const base64 = await fileToBase64(imageFile);
    parts = [prompt, { inlineData: { data: base64, mimeType: imageFile.type } }];
  }
  const result = await model.generateContent(parts);
  const response = result.response;
  let mode = 'unknown';
  try {
    mode = response.inferenceSource || response.inferenceMode || 'unknown';
  } catch {}
  return { text: response.text(), mode, raw: result };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}