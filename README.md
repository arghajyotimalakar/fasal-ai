# Fasal AI · फसल AI

A bilingual crop-photo assessment prototype for Team Argha, NIT Agartala. Upload a clear photo and optionally describe the crop, timing and spread of symptoms. The server sends the photo and notes to Gemini. The result describes visible evidence, a possible explanation and practical follow-up in Hindi and English. A single photo cannot establish field-wide severity, yield loss or diagnostic accuracy.

## Run locally

Use Node.js 22 or newer. Install dependencies with `npm install`. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to a valid server-side Google Gemini API key. Keep that file private. Set `GEMINI_MODEL` if your account uses a different image-capable model supporting structured output. Restart the app after changing configuration.

Run `npm run dev` and open http://localhost:3001. For a production build use `npm run build` followed by `npm start`. Run `npm test` for the repository checks. A missing key, quota limit or failed model request produces an error. Analysis requires connectivity.

## Using the app

Choose Hindi or English and upload a JPEG, PNG or WebP. The browser decodes and resizes the photo before upload. Results distinguish suspected issues, apparently healthy plants, uncertain cases, unclear photos and unrelated images. The app provides a Kisan Call Centre link for expert follow-up.

Use Listen to hear the assessment, evidence and next steps. Audio uses the selected language and the voices exposed by the device. If the browser has no matching voice, enable a Hindi or English voice in the device speech settings. Switch languages or press Stop to end playback.

## License

[MIT](LICENSE)
