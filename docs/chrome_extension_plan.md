# Murasu Score – Google Chrome Extension Implementation Plan

## 1. Product Vision
A **Manifest V3 Chrome Extension** for **Murasu Score** (*Free SEO & AI Search Audit by MIN MURASU*) that lets agency staff and prospects audit any open browser tab in one click—combining **instant client-side DOM inspection** with **full server-side Murasu Score audits** powered by `https://open-seo-minmurasu.vercel.app/`.

---

## 2. Two-Mode Architecture (Fast + Deep)

### Mode A: Instant Tab Inspector (0ms Server Wait)
Runs directly in the active tab via a lightweight content script—works even on **React/Next.js SPAs**, **staging URLs**, or **logged-in pages**:
- **On-Page SEO:** Title & Meta Description (with live character-count bars), `<h1>`–`<h6>` tree, Canonical URL, `noindex`/`nofollow` meta, Image `alt` coverage, Schema.org JSON-LD types.
- **Analytics & Tracking:** Detects GA4, GTM, Meta Pixel, Google Ads, Clarity, Hotjar, TikTok, LinkedIn, and Consent Mode directly from the live rendered DOM.
- **CRO & Lead Capture:** Detects CTAs, form field counts, `tel:` / WhatsApp links, and chat widgets.
- **Technical:** Redirects, link counts (internal vs. external, `nofollow`), and Open Graph / Twitter Card preview.

### Mode B: Full Cloud Audit (12 Areas · 90 Checks)
Clicking **"Run Full Murasu Score"** sends the tab URL to `POST /api/audit` (or `POST /api/v1/audit` with API key) and streams progress in the popup:
- Displays the **12-area grade (`A+`–`F`)** and **0–100 score** on the extension badge.
- One-click links to **Open Full Report**, **Print / Export PDF**, **Check LLM Visibility** (`/llm-visibility`), or **Copy VibeCode Fix Prompt**.

---

## 3. Extension Structure (Manifest V3)

Place in `chrome-extension/` (or a dedicated workspace package) using MIN MURASU brand tokens (`#0d2444` navy, `#f28c28` orange, `#0b71a8` blue):

```text
chrome-extension/
├── manifest.json            # MV3 config (activeTab, storage, scripting)
├── src/
│   ├── background.ts        # Service worker: API calls, badge score, domain cache
│   ├── content.ts           # Live DOM extractor (SEO, Analytics, CRO, Links, Schema)
│   ├── popup/
│   │   ├── index.html
│   │   ├── popup.tsx        # Tabs: Overview | SEO | Tracking | CRO | Full Audit
│   │   └── popup.css        # Compact 400×560px UI matching Murasu Score
│   └── options/
│       ├── index.html
│       └── options.tsx      # Configure API Base URL & optional murasu_live_ API Key
├── icons/                   # 16×16, 32×32, 48×48, 128×128 MIN MURASU drum icons
└── package.json             # Vite + TypeScript MV3 build
```

### Minimal Permissions (Faster Chrome Web Store Review)
- `activeTab` & `scripting` — only reads the current tab when the user clicks the extension icon (avoids broad `<all_urls>` warnings).
- `storage` — caches recent scores and user settings (API URL / API key).
- `host_permissions`: `["https://open-seo-minmurasu.vercel.app/*"]`.

---

## 4. Backend Touchpoints in `open-seo-main`
1. **CORS for Extension Origins:** Update `src/proxy.ts` to allow `Access-Control-Allow-Origin: chrome-extension://<EXTENSION_ID>` (and `OPTIONS` preflight) on `/api/audit`, `/api/preview`, `/api/llm-visibility`, and `/api/v1/*`.
2. **Extension Source Tag:** Add `'extension'` to `ReportSource` in `src/shared/types.ts` and `src/app/api/audit/route.ts` so extension-triggered audits are tracked separately in History.
3. **Optional Lead Capture Toggle:** In public/lead-gen builds of the extension, reuse the compact 4-field intake form (Name, Phone, Email, URL) before unlocking the full PDF report.

---

## 5. Phased Implementation Plan

1. **Phase 1 — Backend Prep (`open-seo-main`):** Add `'extension'` `ReportSource` and CORS preflight headers in `src/proxy.ts`.
2. **Phase 2 — MV3 Scaffold & Live DOM Scanner:** Set up `chrome-extension/` with Vite + TypeScript, `manifest.json`, and `content.ts` (reusing the same detection patterns as `analytics.ts` and `cro.ts`).
3. **Phase 3 — Popup UI & Full Audit Integration:** Build the 5-tab popup (`Overview`, `SEO`, `Tracking`, `CRO`, `Full Audit`), background service worker, and extension icon grade badge (`A+`–`F`).
4. **Phase 4 — Options Page & API Key Auth:** Add Settings/Options for custom self-hosted URLs and `Bearer murasu_live_...` authentication.
5. **Phase 5 — QA & Chrome Web Store Submission:** Test unpacked in Chrome (`chrome://extensions`), verify light/dark/SPA pages, prepare 1280×800 screenshots, privacy policy link (`/about`), and submit to the Chrome Web Store.
