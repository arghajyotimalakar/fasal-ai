'use client';
import { useEffect, useRef, useState } from 'react';
import { sections, type Assessment, type Language } from '../lib/assessment';
import ReadAloud from './ReadAloud';

const messages: Record<string, [string, string]> = {
  invalid_image: ['साफ़ JPG, PNG या WebP फोटो चुनें।', 'Choose a readable JPG, PNG or WebP photo.'],
  too_large: ['छोटी फोटो चुनें या पत्ती वाले हिस्से को काटें।', 'Choose a smaller photo or crop around the leaf.'],
  invalid_notes: ['विवरण 400 अक्षरों में लिखें।', 'Keep field notes within 400 characters.'],
  not_configured: ['फोटो की जाँच अभी उपलब्ध नहीं है। सर्वर पर Gemini की कुंजी जोड़नी होगी।', 'Live analysis is unavailable. The server needs a Gemini API key.'],
  quota: ['अभी सेवा व्यस्त है। थोड़ी देर बाद कोशिश करें।', 'The analysis service has reached its request limit. Try again later.'],
  timeout: ['जाँच में अधिक समय लगा। फिर कोशिश करें।', 'Analysis timed out. Please try again.'],
  incomplete: ['पूरा उत्तर नहीं मिला। फिर कोशिश करें।', 'The model returned an incomplete assessment. Please retry.'],
  service_error: ['जाँच पूरी नहीं हुई। कनेक्शन जाँचें और फिर कोशिश करें।', 'Analysis could not be completed. Check your connection and try again.'],
};
const labels = {
  suspected: ['संभावित समस्या', 'Suspected issue'], healthy: ['फोटो में रोग के स्पष्ट संकेत नहीं दिखे', 'No visible signs of disease'],
  uncertain: ['कारण स्पष्ट नहीं है', 'Cause uncertain'], unclear: ['एक और फोटो चाहिए', 'A clearer photo is needed'],
  not_crop: ['फसल दिखाई नहीं दे रही', 'No crop visible'],
};
const headings = { finding: ['पहली राय', 'Assessment'], evidence: ['फोटो में क्या दिखा', 'Visible evidence'],
  nextStep: ['अब क्या करें', 'Next step'], prevention: ['आगे का ध्यान', 'Follow-up'] };

export default function FasalClient() {
  const [lang, setLang] = useState<Language>('hi');
  const [photo, setPhoto] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Assessment | null>(null);
  const sequence = useRef(0);
  const hi = lang === 'hi';
  const idx = hi ? 0 : 1;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  async function select(file?: File) {
    if (!file || busy) return;
    const version = ++sequence.current;
    setResult(null); setPhoto(''); setError(''); setReading(true); setNotes('');
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('invalid_image');
      if (file.size > 20 * 1024 * 1024) throw Error('too_large');
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw Error('invalid_image');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        if (version === sequence.current) setPhoto(canvas.toDataURL('image/jpeg', 0.9));
      } finally { URL.revokeObjectURL(url); }
    } catch (e) {
      if (version === sequence.current) setError(e instanceof Error && e.message === 'too_large' ? 'too_large' : 'invalid_image');
    } finally { if (version === sequence.current) setReading(false); }
  }

  async function analyze() {
    if (!photo || busy || reading) return;
    setBusy(true); setResult(null); setError('');
    try {
      const res = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: photo.split(',')[1], mimeType: 'image/jpeg', notes }) });
      const data = await res.json();
      if (res.ok && data.success) setResult(data.result);
      else setError(data.error in messages ? data.error : 'service_error');
    } catch { setError('service_error'); } finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-stone-50 text-stone-900">
    <div className="mx-auto max-w-xl space-y-5 px-5 py-8">
      <header className="flex items-center justify-between">
        <strong className="text-xl text-green-900">Fasal AI</strong>
        <div aria-label="Language" className="flex gap-1">{(['hi','en'] as const).map(l =>
          <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}
            className={'rounded-lg px-3 py-2 ' + (lang === l ? 'bg-green-900 text-white' : 'bg-white')}>
            {l === 'hi' ? 'हिंदी' : 'English'}</button>)}</div>
      </header>
      <h1 className="text-3xl font-bold">{hi ? 'अपनी फसल की जाँच करें' : 'Check your crop'}</h1>
      <p>{hi ? 'प्राकृतिक रोशनी में प्रभावित पत्ती की साफ़ फोटो लें। पत्ती के निशान और किनारे दिखने चाहिए।' :
        'Photograph the affected leaf in daylight. Keep its markings and edges in focus.'}</p>
      <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void select(e.dataTransfer.files[0]); }}
        className="rounded-2xl border border-stone-300 bg-white p-4">
        {photo && <img src={photo} alt={hi ? 'जाँच के लिए चुनी गई फोटो' : 'Photo selected for assessment'} className="mb-3 max-h-80 w-full object-contain" />}
        <label className="block font-semibold">{hi ? 'फोटो चुनें' : 'Choose a photo'}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
            className="mt-2 block w-full text-sm" onChange={e => { void select(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <label className="mt-3 inline-block cursor-pointer rounded-lg border border-green-800 px-3 py-2 text-green-900 focus-within:ring">
          {hi ? 'कैमरे से फोटो लें' : 'Take a photo'}
          <input type="file" className="sr-only" accept="image/*" capture="environment" disabled={busy}
            onChange={e => { void select(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {reading && <p role="status">{hi ? 'फोटो तैयार हो रही है…' : 'Preparing photo…'}</p>}
      </div>
      <label className="block font-semibold">{hi ? 'खेत की जानकारी (वैकल्पिक)' : 'Field notes (optional)'}
        <textarea value={notes} disabled={busy} maxLength={400} onChange={e => { setNotes(e.target.value); setResult(null); }}
          placeholder={hi ? 'कौन सी फसल है? निशान कब दिखे? आसपास के पौधों पर भी हैं?' : 'Which crop? When did symptoms start? Are nearby plants affected?'}
          className="mt-2 block w-full rounded-xl border border-stone-300 bg-white p-3 font-normal" />
      </label>
      <p className="text-sm text-stone-600">{hi ? 'जाँच के लिए फोटो और खेत की जानकारी Google Gemini को भेजी जाएगी।' : 'Your photo and field notes will be sent to Google Gemini for analysis.'}</p>
      <button onClick={analyze} disabled={!photo || busy || reading} className="w-full rounded-xl bg-green-900 p-3 font-semibold text-white disabled:opacity-50">
        {busy ? (hi ? 'फोटो की जाँच हो रही है…' : 'Examining your photo…') : (hi ? 'फोटो की जाँच करें' : 'Analyze photo')}
      </button>
      {error && <p role="alert" className="rounded-xl bg-amber-100 p-4">{messages[error][idx]}</p>}
      {result && <section aria-live="polite" className="space-y-4 rounded-2xl border border-green-200 bg-white p-5">
        <h2 className="text-xl font-bold text-green-900">{labels[result.status][idx]}</h2>
        <ReadAloud key={lang} lang={lang} lines={[labels[result.status][idx], ...sections.map(key => result[lang][key])]} />
        {sections.map(key => <div key={key}><h3 className="font-semibold">{headings[key][idx]}</h3><p>{result[lang][key]}</p></div>)}
      </section>}
      <a href="tel:18001801551" className="block text-green-900 underline">{hi ? 'किसान कॉल सेंटर' : 'Kisan Call Centre'} · 1800-180-1551</a>
    </div>
  </main>;
}
