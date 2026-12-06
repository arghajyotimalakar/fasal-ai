# 🚀 Deploy Fasal AI to Vercel (Public Mobile & Website Link)

Follow these 4 simple steps on **either laptop** to get a live public link like `https://fasal-ai.vercel.app` that opens smoothly on any phone or laptop:

---

## Step 1: Get Your Free Google Gemini API Key
1. Open **[https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)**.
2. Sign in with your Google account and click **"Create API key"**.
3. Copy the key (starts with `AIza...`).

> **To test Live AI locally on your laptop too:**  
> Create a `.env.local` file inside `C:\Users\Administrator\.gemini\antigravity\scratch\fasalai` containing:
> ```env
> GEMINI_API_KEY=AIza...your-real-key-here...
> ```
> *(Note: `.env.local` is ignored by `.gitignore` so your secret key is never pushed to GitHub.)*

---

## Step 2: Push Latest Updates to GitHub
Run **`push_to_github.bat`** inside `C:\Users\Administrator\.gemini\antigravity\scratch\fasalai` (or run `git push origin main` in your terminal) so your GitHub repo (`https://github.com/arghajyotimalakar/fasal-ai`) has all the latest mobile + Vercel fixes.

---

## Step 3: Deploy on Vercel (2 Minutes, Free)
1. Go to **[https://vercel.com](https://vercel.com)** and click **Sign Up → Continue with GitHub**.
2. Click **Add New… → Project**.
3. Find **`fasal-ai`** and click **Import**.
4. Leave Framework Preset as **Next.js** (auto-detected).
5. Expand **Environment Variables** and add:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: *(paste your `AIza...` key)*
6. Click **Deploy** and wait 1–2 minutes!

---

## Step 4: Verify on Your Phone
1. Open your new Vercel link (e.g., `https://fasal-ai-xxxx.vercel.app`).
2. Visit `https://your-link.vercel.app/api/analyze` — confirm it shows `"liveAI": true`.
3. Open the main link on your phone:
   - Tap **📸 Camera** or **🖼️ Gallery** to test a real crop leaf photo → verify the green **✅ Live AI Analysis** badge!
   - Tap any of the **3 🧪 Demo buttons** → verify the amber **🧪 डेमो उदाहरण** badge!
   - Tap **🔊 सुनें** to test Hindi voice output.
4. **Install as Mobile App (PWA):**
   - **Android Chrome:** Tap `⋮` menu → **Add to Home screen**
   - **iPhone Safari:** Tap **Share** → **Add to Home Screen**

---

## 🛠️ Quick Troubleshooting

| Issue | Fix |
|---|---|
| `"Live AI is not configured yet"` | Check `GEMINI_API_KEY` in `.env.local` (local) or Vercel → Settings → Environment Variables → **Redeploy**. |
| `"Live AI analysis failed"` | Verify your key at `aistudio.google.com`. In Vercel Environment Variables, add `GEMINI_MODEL` = `gemini-flash-latest` and **Redeploy**. |
| No Hindi voice on phone | On Android: **Settings → Accessibility / System → Text-to-speech output** → download **Hindi (India)**. |
| `413 Payload Too Large` | Already fixed! `FasalClient.tsx` automatically shrinks mobile camera photos to `<= 1024px` JPEG before upload. |
