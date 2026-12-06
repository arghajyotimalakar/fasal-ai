import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export const maxDuration = 30;

// ─── Types ──────────────────────────────────────────────────────────────────
export interface CropAnalysisResult {
  cropName: string;
  cropNameHindi: string;
  diseaseName: string;
  diseaseNameHindi: string;
  severityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  confidenceScore: number; // 0-100
  isHealthy: boolean;
  symptoms: string[];
  symptomsHindi: string[];
  causes: string;
  causesHindi: string;
  treatment: {
    immediate: string[];
    immediateHindi: string[];
    chemical: string[];
    chemicalHindi: string[];
    organic: string[];
    organicHindi: string[];
  };
  prevention: string[];
  preventionHindi: string[];
  estimatedYieldLoss: string;
  urgency: string;
  urgencyHindi: string;
  nearbyHelp: string;
  kccHelpline: string;
}

// ─── Built-in ICAR Demo Examples (for explicit Demo button taps) ─────────────
const FALLBACK_DISEASES: Record<string, CropAnalysisResult> = {
  wheat_rust: {
    cropName: 'Wheat',
    cropNameHindi: 'गेहूँ',
    diseaseName: 'Wheat Yellow Rust (Stripe Rust)',
    diseaseNameHindi: 'गेहूँ का पीला रतुआ (पट्टी रोग)',
    severityLevel: 'HIGH',
    confidenceScore: 87,
    isHealthy: false,
    symptoms: ['Yellow-orange powdery stripes on leaves', 'Leaves turning yellow', 'Stunted plant growth'],
    symptomsHindi: ['पत्तियों पर पीले-नारंगी रंग की धारियाँ', 'पत्तियों का पीला होना', 'पौधे की वृद्धि रुकना'],
    causes: 'Fungal infection (Puccinia striiformis). Spreads through wind in cool, moist weather.',
    causesHindi: 'फफूँदी संक्रमण (Puccinia striiformis)। ठंडे, नम मौसम में हवा से फैलता है।',
    treatment: {
      immediate: ['Remove and burn infected leaves immediately', 'Improve field drainage'],
      immediateHindi: ['संक्रमित पत्तियाँ तुरंत हटाकर जलाएं', 'खेत की जल निकासी सुधारें'],
      chemical: ['Spray Propiconazole 25% EC (1ml/litre water)', 'Tebuconazole 25.9% EC (0.75ml/litre)'],
      chemicalHindi: ['प्रोपिकोनाजोल 25% EC (1ml/लीटर पानी) का छिड़काव करें', 'टेबुकोनाजोल 25.9% EC (0.75ml/लीटर)'],
      organic: ['Spray diluted neem oil (5ml/litre)', 'Use turmeric + water spray as natural antifungal'],
      organicHindi: ['पतला नीम का तेल (5ml/लीटर) छिड़कें', 'हल्दी + पानी का घोल प्राकृतिक फफूँदनाशक के रूप में'],
    },
    prevention: ['Use rust-resistant wheat varieties like HD-2967', 'Early sowing before peak rust season'],
    preventionHindi: ['HD-2967 जैसी रतुआ-प्रतिरोधी गेहूँ किस्मों का उपयोग करें', 'रतुआ के मौसम से पहले बुवाई करें'],
    estimatedYieldLoss: '20-40% if untreated within 2 weeks',
    urgency: '⚠️ Act within 3-5 days to prevent spread',
    urgencyHindi: '⚠️ फैलाव रोकने के लिए 3-5 दिनों में कार्रवाई करें',
    nearbyHelp: 'Visit your nearest Krishi Vigyan Kendra (KVK) or District Agriculture Officer',
    kccHelpline: '📞 Kisan Call Centre: 1800-180-1551 (Free, 24/7, Hindi)',
  },
  rice_blast: {
    cropName: 'Rice (Paddy)',
    cropNameHindi: 'धान (चावल)',
    diseaseName: 'Rice Blast Disease (Magnaporthe oryzae)',
    diseaseNameHindi: 'धान का झुलसा रोग (ब्लास्ट)',
    severityLevel: 'CRITICAL',
    confidenceScore: 91,
    isHealthy: false,
    symptoms: [
      'Diamond/spindle-shaped lesions with gray-white centers and brown borders',
      'Neck rot causing panicles to break or turn white with empty grains',
    ],
    symptomsHindi: [
      'पत्तियों पर नाव/हीरे के आकार के सफेद-धूसर धब्बे और भूरे किनारे',
      'बाली की गर्दन सड़ना जिससे दाने खाली रह जाते हैं',
    ],
    causes: 'Fungal pathogen (Magnaporthe oryzae). Triggered by high humidity (>90%) and excess nitrogen fertilizer.',
    causesHindi: 'फफूँदी जनित रोग (Magnaporthe oryzae)। अधिक नमी (>90%) और ज्यादा यूरिया खाद से तेजी से फैलता है।',
    treatment: {
      immediate: ['Stop urea/nitrogen top-dressing immediately', 'Drain excess standing water for 24-48 hours'],
      immediateHindi: ['खेत में यूरिया/नाइट्रोजन खाद डालना तुरंत बंद करें', '24-48 घंटे के लिए अतिरिक्त पानी निकाल दें'],
      chemical: ['Spray Tricyclazole 75% WP (0.6g/litre water)', 'Isoprothiolane 40% EC (1.5ml/litre)'],
      chemicalHindi: ['ट्राइसाइक्लाजोल 75% WP (0.6g/लीटर पानी) का छिड़काव करें', 'आइसोप्रोथियोलेन 40% EC (1.5ml/लीटर)'],
      organic: ['Spray Pseudomonas fluorescens bio-agent (5g/litre)', '10% diluted cow urine + garlic extract spray'],
      organicHindi: ['स्यूडोमोनास फ्लोरेसेंस (5g/लीटर पानी) का जैविक छिड़काव', '10% गोमूत्र + लहसुन अर्क का घोल छिड़कें'],
    },
    prevention: ['Treat seeds with Carbendazim (2g/kg) before nursery sowing', 'Maintain balanced NPK fertilization'],
    preventionHindi: ['बुवाई से पहले कार्बेन्डाजिम (2g/किलो) से बीज उपचार करें', 'संतुलित NPK खाद का उपयोग करें'],
    estimatedYieldLoss: '40-70% if neck blast spreads across field',
    urgency: '🚨 Act within 48 hours to protect grain filling',
    urgencyHindi: '🚨 फसल की बालियां बचाने के लिए 48 घंटे में उपचार करें',
    nearbyHelp: 'Contact your Block Krishi Vigyan Kendra (KVK) or State Agri Extension Officer',
    kccHelpline: '📞 Kisan Call Centre: 1800-180-1551 (Free, 24/7, Hindi)',
  },
  tomato_blight: {
    cropName: 'Tomato',
    cropNameHindi: 'टमाटर',
    diseaseName: 'Tomato Early Blight (Alternaria solani)',
    diseaseNameHindi: 'टमाटर का अगेती झुलसा रोग',
    severityLevel: 'MEDIUM',
    confidenceScore: 89,
    isHealthy: false,
    symptoms: [
      'Dark brown spots with concentric target-board rings on older lower leaves',
      'Yellow halo around lesions leading to premature leaf drop',
    ],
    symptomsHindi: [
      'निचली पत्तियों पर छल्लेदार (टारगेट जैसे) गहरे भूरे धब्बे',
      'धब्बों के चारों ओर पीलापन और समय से पहले पत्तियाँ झड़ना',
    ],
    causes: 'Fungal infection (Alternaria solani) splashing from soil onto lower leaves during warm, humid weather.',
    causesHindi: 'फफूँदी संक्रमण (Alternaria solani)। गर्म और नमी वाले मौसम में मिट्टी के छींटों से निचली पत्तियों पर फैलता है।',
    treatment: {
      immediate: ['Prune and destroy infected lower leaves', 'Water strictly at root base; avoid overhead sprinkling'],
      immediateHindi: ['संक्रमित निचली पत्तियों को तोड़कर खेत से दूर नष्ट करें', 'केवल पौधों की जड़ों में सिंचाई करें, ऊपर से पानी न डालें'],
      chemical: ['Spray Mancozeb 75% WP (2g/litre water)', 'Azoxystrobin 23% SC (1ml/litre)'],
      chemicalHindi: ['मैंकोजेब 75% WP (2g/लीटर पानी) का छिड़काव करें', 'एजोक्सीस्ट्रोबिन 23% SC (1ml/लीटर)'],
      organic: ['Spray baking soda (5g/L) + neem oil (3ml/L)', 'Soil drenching with Trichoderma viride'],
      organicHindi: ['मीठा सोडा (5g/L) + नीम तेल (3ml/L) का घोल छिड़कें', 'ट्राइकोडर्मा विरिडी जैविक फफूँदनाशक का उपयोग करें'],
    },
    prevention: ['Use dry paddy straw mulching around plants', 'Follow 2-3 year crop rotation'],
    preventionHindi: ['पौधों के नीचे सूखे पुआल की मल्चिंग करें', '2-3 साल का फसल चक्र अपनाएं'],
    estimatedYieldLoss: '20-35% marketable fruit loss if left untreated',
    urgency: '⚠️ Start treatment within 4-6 days to save upcoming fruiting',
    urgencyHindi: '⚠️ फल खराब होने से बचाने के लिए 4-6 दिनों में उपचार शुरू करें',
    nearbyHelp: 'Consult your nearest KVK Horticulture Specialist',
    kccHelpline: '📞 Kisan Call Centre: 1800-180-1551 (Free, 24/7, Hindi)',
  },
};

function resolveDemoFallback(sampleHint?: string, fileName?: string): CropAnalysisResult {
  const hint = `${sampleHint || ''} ${fileName || ''}`.toLowerCase();
  if (hint.includes('rice') || hint.includes('paddy') || hint.includes('blast') || hint.includes('dhan')) {
    return FALLBACK_DISEASES.rice_blast;
  }
  if (hint.includes('tomato') || hint.includes('blight') || hint.includes('tamatar')) {
    return FALLBACK_DISEASES.tomato_blight;
  }
  return FALLBACK_DISEASES.wheat_rust;
}

function asStringArray(val: unknown, fallback: string[]): string[] {
  if (Array.isArray(val)) {
    const cleaned = val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
    if (cleaned.length > 0) return cleaned;
  }
  return fallback;
}

function normalizeAiResult(raw: Record<string, unknown>): CropAnalysisResult {
  const sev = String(raw.severityLevel || 'MEDIUM').toUpperCase();
  const validSeverity: CropAnalysisResult['severityLevel'] =
    sev === 'LOW' || sev === 'MEDIUM' || sev === 'HIGH' || sev === 'CRITICAL' ? sev : 'MEDIUM';

  const confNum = Number(raw.confidenceScore);
  const confidenceScore = Number.isFinite(confNum) ? Math.max(0, Math.min(100, Math.round(confNum))) : 80;
  const t = (raw.treatment && typeof raw.treatment === 'object' ? raw.treatment : {}) as Record<string, unknown>;

  return {
    cropName: typeof raw.cropName === 'string' && raw.cropName ? raw.cropName : 'Detected Crop',
    cropNameHindi: typeof raw.cropNameHindi === 'string' && raw.cropNameHindi ? raw.cropNameHindi : 'पहचानी गई फसल',
    diseaseName: typeof raw.diseaseName === 'string' && raw.diseaseName ? raw.diseaseName : 'Crop Condition',
    diseaseNameHindi: typeof raw.diseaseNameHindi === 'string' && raw.diseaseNameHindi ? raw.diseaseNameHindi : 'फसल की स्थिति',
    severityLevel: validSeverity,
    confidenceScore,
    isHealthy: Boolean(raw.isHealthy),
    symptoms: asStringArray(raw.symptoms, ['Visual discoloration or spots detected on leaf surface']),
    symptomsHindi: asStringArray(raw.symptomsHindi, ['पत्तियों पर रंग परिवर्तन या धब्बे दिखाई दे रहे हैं']),
    causes: typeof raw.causes === 'string' && raw.causes ? raw.causes : 'Environmental stress or pathogen infection.',
    causesHindi: typeof raw.causesHindi === 'string' && raw.causesHindi ? raw.causesHindi : 'मौसम तनाव या फफूँदी/जीवाणु संक्रमण।',
    treatment: {
      immediate: asStringArray(t.immediate, ['Inspect surrounding plants and isolate severely affected leaves']),
      immediateHindi: asStringArray(t.immediateHindi, ['आसपास के पौधों की जाँच करें और संक्रमित पत्तियां अलग करें']),
      chemical: asStringArray(t.chemical, ['Consult local KVK/Agri officer for exact dosage before spraying']),
      chemicalHindi: asStringArray(t.chemicalHindi, ['छिड़काव से पहले नजदीकी KVK या कृषि केंद्र से सही मात्रा की पुष्टि करें']),
      organic: asStringArray(t.organic, ['Neem oil spray (3-5 ml/litre water) as safe preventive measure']),
      organicHindi: asStringArray(t.organicHindi, ['सुरक्षित बचाव के लिए नीम के तेल (3-5 ml/लीटर पानी) का छिड़काव करें']),
    },
    prevention: asStringArray(raw.prevention, ['Use certified disease-resistant seeds and ensure good drainage']),
    preventionHindi: asStringArray(raw.preventionHindi, ['प्रमाणित रोग-प्रतिरोधी बीज और उचित जल निकासी का उपयोग करें']),
    estimatedYieldLoss:
      typeof raw.estimatedYieldLoss === 'string' && raw.estimatedYieldLoss ? raw.estimatedYieldLoss : 'Varies by spread stage',
    urgency: typeof raw.urgency === 'string' && raw.urgency ? raw.urgency : '⚠️ Monitor closely and confirm with KVK',
    urgencyHindi: typeof raw.urgencyHindi === 'string' && raw.urgencyHindi ? raw.urgencyHindi : '⚠️ फसल की निगरानी करें और KVK से सलाह लें',
    nearbyHelp:
      typeof raw.nearbyHelp === 'string' && raw.nearbyHelp
        ? raw.nearbyHelp
        : 'Visit your nearest Krishi Vigyan Kendra (KVK) or District Agriculture Officer',
    kccHelpline:
      typeof raw.kccHelpline === 'string' && raw.kccHelpline
        ? raw.kccHelpline
        : '📞 Kisan Call Centre: 1800-180-1551 (Free, 24/7, Hindi)',
  };
}

function getConfiguredApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim() || '';
  if (!raw || raw === 'your-gemini-api-key-here' || raw === 'your-free-gemini-api-key-here' || raw.length < 15) {
    return null;
  }
  return raw;
}

// ─── GET health & liveAI status check ───────────────────────────────────────
export async function GET() {
  const apiKey = getConfiguredApiKey();
  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  return NextResponse.json({
    status: 'Fasal AI API Ready',
    version: '1.0.0',
    liveAI: Boolean(apiKey),
    model: primaryModel,
  });
}

// ─── POST: Main crop disease analysis ────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType = 'image/jpeg', sampleHint, fileName, demoMode } = await req.json();

    // ─── Explicit Demo Mode (3 Built-In Sample Buttons) ──────────────────────
    if (demoMode === true || sampleHint) {
      const demoResult = resolveDemoFallback(sampleHint, fileName);
      return NextResponse.json({
        success: true,
        result: demoResult,
        source: 'demo-mode',
        note: 'Built-in ICAR demo example.',
      });
    }

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json({ success: false, error: 'Image data is required' }, { status: 400 });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    const apiKey = getConfiguredApiKey();

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          code: 'NO_API_KEY',
          error:
            'Live AI is not configured yet (GEMINI_API_KEY missing). Add GEMINI_API_KEY in .env.local or Vercel Environment Variables, or tap one of the 3 Demo buttons below.',
        },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const modelsToTry = primaryModel === 'gemini-flash-latest' ? ['gemini-flash-latest'] : [primaryModel, 'gemini-flash-latest'];

    const promptText = `You are FasalAI, an expert agricultural scientist specializing in Indian crop diseases.
Analyze the uploaded crop/plant image and provide a comprehensive disease diagnosis.

You are trained on Indian agricultural conditions, monsoon crop diseases, ICAR research, and Kisan knowledge.
Always provide actionable advice that a semi-literate Indian farmer can understand and implement immediately.
Provide all text in BOTH English AND Hindi (Devanagari script).

If the crop is healthy, set "isHealthy": true, "severityLevel": "LOW", and still provide preventive tips.
If the image is NOT a plant/crop leaf, clearly say so in diseaseName and diseaseNameHindi and ask the farmer to upload a clear crop photo.
Be specific about the disease name, treatment chemicals available in Indian rural markets, and organic/home-remedy alternatives.

Return ONLY valid JSON with this EXACT structure (no markdown fences):
{
  "cropName": "English crop name",
  "cropNameHindi": "हिंदी में फसल का नाम",
  "diseaseName": "Disease name in English",
  "diseaseNameHindi": "हिंदी में रोग का नाम",
  "severityLevel": "LOW|MEDIUM|HIGH|CRITICAL",
  "confidenceScore": 85,
  "isHealthy": false,
  "symptoms": ["symptom 1", "symptom 2"],
  "symptomsHindi": ["लक्षण 1", "लक्षण 2"],
  "causes": "Brief cause explanation",
  "causesHindi": "हिंदी में कारण",
  "treatment": {
    "immediate": ["step 1", "step 2"],
    "immediateHindi": ["चरण 1", "चरण 2"],
    "chemical": ["chemical treatment"],
    "chemicalHindi": ["रासायनिक उपचार"],
    "organic": ["organic remedy"],
    "organicHindi": ["जैविक उपाय"]
  },
  "prevention": ["prevention tip 1"],
  "preventionHindi": ["रोकथाम 1"],
  "estimatedYieldLoss": "XX% if untreated",
  "urgency": "English urgency message",
  "urgencyHindi": "हिंदी में तात्कालिकता",
  "nearbyHelp": "Visit your KVK or agriculture officer",
  "kccHelpline": "📞 Kisan Call Centre: 1800-180-1551 (Free, 24/7)"
}`;

    let lastError: unknown = null;
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { data: cleanBase64, mimeType } },
                { text: promptText },
              ],
            },
          ],
        });

        const raw = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
          const result = normalizeAiResult(parsed);
          return NextResponse.json({ success: true, result, source: modelName });
        }
        lastError = new Error(`Model ${modelName} returned non-JSON response.`);
      } catch (err) {
        lastError = err;
        console.error(`Gemini model ${modelName} failed:`, err);
      }
    }

    console.error('All Gemini models failed:', lastError);
    return NextResponse.json(
      {
        success: false,
        code: 'AI_FAILED',
        error:
          'Live AI analysis failed. Please verify your GEMINI_API_KEY in Google AI Studio (or set GEMINI_MODEL=gemini-flash-latest in Vercel), or use the built-in Demo buttons below.',
      },
      { status: 502 }
    );
  } catch (error) {
    console.error('Fasal AI API Error:', error);
    return NextResponse.json({ success: false, error: 'Analysis failed. Please try again.' }, { status: 500 });
  }
}
