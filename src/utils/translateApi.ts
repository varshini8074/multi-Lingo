import { COMMON_PHRASES } from './languages';

export interface TranslationResult {
  translatedText: string;
  sourceLang: string;
  confidence: 'High' | 'Medium' | 'Low';
  confidenceScore: number;
  transliteration?: string;
  srcTransliteration?: string;
  alternativeTranslations?: string[];
  dictionaryEntries?: {
    wordType: string;
    terms: string[];
  }[];
}

// Helper to look up local phrase translations if offline or API fails
function findLocalTranslation(text: string, sl: string, tl: string): TranslationResult | null {
  const cleanText = text.trim().toLowerCase();
  
  // Find matching phrase in local DB
  const match = COMMON_PHRASES.find(entry => 
    entry.english.toLowerCase() === cleanText ||
    entry.alternatives?.some(alt => alt.toLowerCase() === cleanText)
  );

  if (match) {
    const translationEntry = match.translations[tl];
    if (translationEntry) {
      return {
        translatedText: translationEntry.translation,
        sourceLang: sl === 'auto' ? 'en' : sl,
        confidence: 'High',
        confidenceScore: 1.0,
        transliteration: translationEntry.pronunciation,
        alternativeTranslations: match.alternatives,
        dictionaryEntries: [
          { wordType: match.category, terms: [translationEntry.translation] }
        ]
      };
    }
  }
  return null;
}

export async function translateText(
  text: string,
  sl: string,
  tl: string
): Promise<TranslationResult> {
  if (!text || !text.trim()) {
    throw new Error('Please enter some text to translate.');
  }

  // 1. Check local DB first for instant common greetings / offline fallback
  const localMatch = findLocalTranslation(text, sl, tl);
  if (localMatch && !navigator.onLine) {
    return localMatch;
  }

  // 2. Fetch from Google Translate free client API
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=bd&dt=rm&dj=1&q=${encodeURIComponent(text.trim())}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API returned error status: ${response.status}`);
    }

    const data = await response.json();

    if (!data || !data.sentences) {
      throw new Error('Invalid response received from translation service.');
    }

    // Extract translations (it can be split across multiple sentences)
    let translatedText = '';
    let transliteration = '';
    let srcTransliteration = '';

    data.sentences.forEach((s: { trans?: string; translit?: string; src_translit?: string }) => {
      if (s.trans) {
        translatedText += s.trans;
      }
      if (s.translit) {
        transliteration += s.translit + ' ';
      }
      if (s.src_translit) {
        srcTransliteration += s.src_translit + ' ';
      }
    });

    translatedText = translatedText.trim();
    transliteration = transliteration.trim();
    srcTransliteration = srcTransliteration.trim();

    // Detected language
    const detectedLang = data.src || (sl === 'auto' ? 'en' : sl);

    // Confidence
    const confidenceScore = typeof data.confidence === 'number' ? data.confidence : 1.0;
    let confidence: 'High' | 'Medium' | 'Low' = 'High';
    if (confidenceScore < 0.4) {
      confidence = 'Low';
    } else if (confidenceScore < 0.8) {
      confidence = 'Medium';
    }

    // Extract dictionary alternatives
    let alternativeTranslations: string[] = [];
    const dictionaryEntries: { wordType: string; terms: string[] }[] = [];

    if (data.dict) {
      data.dict.forEach((d: { pos: string; terms: string[] }) => {
        const wordType = d.pos || 'alternative';
        const terms = d.terms || [];
        if (terms.length > 0) {
          dictionaryEntries.push({ wordType, terms });
          alternativeTranslations = [...alternativeTranslations, ...terms];
        }
      });
    }

    // Limit alternative count
    alternativeTranslations = Array.from(new Set(alternativeTranslations)).slice(0, 5);

    return {
      translatedText,
      sourceLang: detectedLang,
      confidence,
      confidenceScore,
      transliteration: transliteration || undefined,
      srcTransliteration: srcTransliteration || undefined,
      alternativeTranslations: alternativeTranslations.length > 0 ? alternativeTranslations : undefined,
      dictionaryEntries: dictionaryEntries.length > 0 ? dictionaryEntries : undefined,
    };

  } catch (error) {
    console.error('Translation API error:', error);
    
    // Fall back to local database even if online but the request failed
    const fallback = findLocalTranslation(text, sl, tl);
    if (fallback) {
      return fallback;
    }

    if (!navigator.onLine) {
      throw new Error('Network offline. Please check your internet connection and try again.', { cause: error });
    }

    throw new Error('Failed to connect to the translation service. Please try again later.', { cause: error });
  }
}
