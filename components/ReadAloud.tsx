'use client';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../lib/assessment';

export default function ReadAloud({ lang, lines }: { lang: Language; lines: string[] }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const generation = useRef(0);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const hi = lang === 'hi';
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const refresh = () => setVoices(synth.getVoices());
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => {
      generation.current++;
      synth.removeEventListener('voiceschanged', refresh);
      synth.cancel();
    };
  }, []);
  const locale = hi ? 'hi-IN' : 'en-IN';
  const matching = voices.filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  const voice = matching.find(v => v.lang.replace('_', '-').toLowerCase() === locale.toLowerCase())
    || matching.find(v => v.default) || matching[0];

  function toggle() {
    const synth = window.speechSynthesis;
    const token = ++generation.current;
    synth.cancel();
    setFailed(false);
    if (playing || !voice) { setPlaying(false); return; }
    const sentences = lines.flatMap(line => line.match(/[^।.!?]+[।.!?]*/g) || []).map(s => s.trim()).filter(Boolean);
    setPlaying(true);
    function read(index: number) {
      if (generation.current !== token) return;
      if (index >= sentences.length) { current.current = null; setPlaying(false); return; }
      const utterance = new SpeechSynthesisUtterance(sentences[index]);
      current.current = utterance;
      utterance.voice = voice!;
      utterance.lang = voice!.lang;
      utterance.rate = 0.96;
      utterance.onend = () => read(index + 1);
      utterance.onerror = () => {
        if (generation.current === token) { setPlaying(false); setFailed(true); }
      };
      synth.speak(utterance);
    }
    read(0);
  }
  return <div>
    <button type="button" onClick={toggle} disabled={!voice} aria-pressed={playing}
      className="rounded-xl bg-green-800 px-4 py-3 text-white disabled:opacity-50">
      {playing ? (hi ? 'पढ़ना रोकें' : 'Stop reading') : (hi ? 'हिंदी में सुनें' : 'Listen in English')}
    </button>
    {(!voice || failed) && <p role="status" className="mt-2 text-sm">
      {hi ? 'हिंदी आवाज़ उपलब्ध नहीं है। डिवाइस की स्पीच सेटिंग में हिंदी आवाज़ जोड़ें या नीचे सलाह पढ़ें।'
          : 'English audio is unavailable. Enable an English voice in your device speech settings, or read the guidance below.'}
    </p>}
  </div>;
}
