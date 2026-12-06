import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

// ─── Types ──────────────────────────────────────────────────────────────────
interface CropAnalysisResult {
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

// ─── Fallback local intelligence (works even without Gemini API key) ─────────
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

// ─── GET health check ─────────────────────────────────────────────────────────
export async function GET() {
  return NextResponse.json({ status: 'Fasal AI API Ready', version: '1.0.0' });
}

// ─── POST: Main crop disease analysis ────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType = 'image/jpeg', sampleHint, fileName } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
    const apiKey = process.env.GEMINI_API_KEY;

    // ─── Gemini Vision AI Analysis ──────────────────────────────────────
    if (apiKey && apiKey.length > 10) {
      try {
        const ai = new GoogleGenAI({ apiKey });

        const systemPrompt = `You are FasalAI, an expert agricultural scientist specializing in Indian crop diseases. 
        Analyze the uploaded crop/plant image and provide a comprehensive disease diagnosis.
        
        You are trained on Indian agricultural conditions, monsoon crop diseases, ICAR research, and Kisan knowledge.
        Always provide actionable advice that a semi-literate Indian farmer can understand and implement immediately.
        Provide all text in BOTH English AND Hindi (Devanagari script).
        
        If the crop is healthy, still provide preventive tips.
        Be specific about the disease name, treatment chemicals available in Indian rural markets, and organic/home-remedy alternatives.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    data: cleanBase64,
                    mimeType: mimeType,
                  },
                },
                {
                  text: `${systemPrompt}
                  
                  Analyze this crop image and return a JSON object with this EXACT structure:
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
                  }
                  
                  Return ONLY valid JSON, no markdown code blocks.`,
                },
              ],
            },
          ],
        });

        const raw = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]) as CropAnalysisResult;
          return NextResponse.json({ success: true, result, source: 'gemini-2.5-flash' });
        }
      } catch (aiError) {
        console.error('Gemini API error, using smart fallback:', aiError);
      }
    }

    // ─── Smart Fallback (No API key or AI error): Return demo data ───────
    const fallback = resolveDemoFallback(sampleHint, fileName);
    return NextResponse.json({
      success: true,
      result: fallback,
      source: 'demo-mode',
      note: 'Running in ICAR Offline Demo Mode. Add GEMINI_API_KEY to .env for live AI analysis.',
    });
  } catch (error) {
    console.error('Fasal AI API Error:', error);
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 500 });
  }
}
