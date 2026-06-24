export interface Language {
  code: string;
  name: string;
  nativeName: string;
  direction?: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', direction: 'rtl' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '简体中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', direction: 'rtl' },
];

export interface PhraseTranslation {
  translation: string;
  pronunciation?: string;
}

export interface PhraseEntry {
  english: string;
  category: 'Greetings' | 'Expressions' | 'Questions';
  alternatives?: string[];
  translations: Record<string, PhraseTranslation>;
}

export const COMMON_PHRASES: PhraseEntry[] = [
  {
    english: 'Hello',
    category: 'Greetings',
    alternatives: ['Hi', 'Hey', 'Greetings'],
    translations: {
      hi: { translation: 'नमस्ते', pronunciation: 'Namaste' },
      te: { translation: 'నమస్కారం', pronunciation: 'Namaskāram' },
      ta: { translation: 'வணக்கம்', pronunciation: 'Vanakkam' },
      kn: { translation: 'ನಮಸ್ಕಾರ', pronunciation: 'Namaskāra' },
      ml: { translation: 'നമസ്കാരം', pronunciation: 'Namaskāram' },
      bn: { translation: 'নমস্কার', pronunciation: 'Nômôskar' },
      mr: { translation: 'नमस्कार', pronunciation: 'Namaskār' },
      gu: { translation: 'નમસ્તે', pronunciation: 'Namaste' },
      pa: { translation: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', pronunciation: 'Sat Sri Akal' },
      ur: { translation: 'اسلام علیکم', pronunciation: 'Assalamu Alaikum' },
      fr: { translation: 'Bonjour', pronunciation: 'bon-zhoor' },
      de: { translation: 'Hallo', pronunciation: 'hah-loh' },
      es: { translation: 'Hola', pronunciation: 'oh-lah' },
      it: { translation: 'Ciao', pronunciation: 'chow' },
      pt: { translation: 'Olá', pronunciation: 'oh-lah' },
      ru: { translation: 'Здравствуйте', pronunciation: 'Zdravstvuyte' },
      'zh-CN': { translation: '你好', pronunciation: 'Nǐ hǎo' },
      ja: { translation: 'こんにちは', pronunciation: 'Konnichiwa' },
      ko: { translation: '안녕하세요', pronunciation: 'Annyeonghaseyo' },
      ar: { translation: 'مرحبا', pronunciation: 'Marhaban' }
    }
  },
  {
    english: 'Thank you',
    category: 'Expressions',
    alternatives: ['Thanks', 'Thank you very much', 'Much appreciated'],
    translations: {
      hi: { translation: 'धन्यवाद', pronunciation: 'Dhanyavaad' },
      te: { translation: 'ధన్యవాదాలు', pronunciation: 'Dhanyavādālu' },
      ta: { translation: 'நன்றி', pronunciation: 'Nandri' },
      kn: { translation: 'ಧನ್ಯವಾದಗಳು', pronunciation: 'Dhanyavādagalu' },
      ml: { translation: 'നന്ദി', pronunciation: 'Nandi' },
      bn: { translation: 'ধন্যবাদ', pronunciation: 'Dhōnyōbād' },
      mr: { translation: 'धन्यवाद', pronunciation: 'Dhanyavād' },
      gu: { translation: 'આભાર', pronunciation: 'Ābhāra' },
      pa: { translation: 'ਧੰਨਵਾਦ', pronunciation: 'Dhanavāda' },
      ur: { translation: 'شکریہ', pronunciation: 'Shukriya' },
      fr: { translation: 'Merci', pronunciation: 'mair-see' },
      de: { translation: 'Danke', pronunciation: 'dahn-kuh' },
      es: { translation: 'Gracias', pronunciation: 'grah-syahs' },
      it: { translation: 'Grazie', pronunciation: 'grah-tsee-eh' },
      pt: { translation: 'Obrigado', pronunciation: 'oh-bree-gah-doo' },
      ru: { translation: 'Спасибо', pronunciation: 'Spasibo' },
      'zh-CN': { translation: '谢谢', pronunciation: 'Xièxiè' },
      ja: { translation: 'ありがとう', pronunciation: 'Arigatou' },
      ko: { translation: '감사합니다', pronunciation: 'Gamsahabnida' },
      ar: { translation: 'شكرًا', pronunciation: 'Shukran' }
    }
  },
  {
    english: 'How are you?',
    category: 'Questions',
    alternatives: ['How is it going?', 'How are things?', 'Are you okay?'],
    translations: {
      hi: { translation: 'आप कैसे हैं?', pronunciation: 'Aap kaise hain?' },
      te: { translation: 'మీరు ఎలా ఉన్నారు?', pronunciation: 'Meeru ela unnaaru?' },
      ta: { translation: 'நீங்கள் எப்படி இருக்கிறீர்கள்?', pronunciation: 'Neengal eppadi irukkireergall?' },
      kn: { translation: 'ನೀವು ಹೇಗಿದ್ದೀರಾ?', pronunciation: 'Neevu hēgiddīrā?' },
      ml: { translation: 'സുഖമാണോ?', pronunciation: 'Sukhamāṇō?' },
      bn: { translation: 'আপনি কেমন আছেন?', pronunciation: 'Apni kemon achen?' },
      mr: { translation: 'तुम्ही कसे आहात?', pronunciation: 'Tumhi kase ahat?' },
      gu: { translation: 'તમે કેમ છો?', pronunciation: 'Tame kema cho?' },
      pa: { translation: 'ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?', pronunciation: 'Tusīṁ kivēṁ hō?' },
      ur: { translation: 'آپ کیسے ہیں؟', pronunciation: 'Aap kaise hain?' },
      fr: { translation: 'Comment ça va?', pronunciation: 'ko-mah sah vah' },
      de: { translation: 'Wie geht es dir?', pronunciation: 'vee gayt es deer' },
      es: { translation: '¿Cómo estás?', pronunciation: 'koh-moh ehs-tahs' },
      it: { translation: 'Come stai?', pronunciation: 'koh-meh stahy' },
      pt: { translation: 'Como vai?', pronunciation: 'koh-moh vy' },
      ru: { translation: 'Как дела?', pronunciation: 'Kak dela?' },
      'zh-CN': { translation: '你好吗？', pronunciation: 'Nǐ hǎo ma?' },
      ja: { translation: 'お元気ですか？', pronunciation: 'Ogenki desu ka?' },
      ko: { translation: '어떻게 지내세요?', pronunciation: 'Eotteoke jinaeseyo?' },
      ar: { translation: 'كيف حالك؟', pronunciation: 'Kayfa haluka?' }
    }
  },
  {
    english: 'Goodbye',
    category: 'Greetings',
    alternatives: ['Bye', 'See you later', 'Farewell'],
    translations: {
      hi: { translation: 'अलविदा', pronunciation: 'Alvida' },
      te: { translation: 'వెళ్ళివస్తాను', pronunciation: 'Vellivastānu' },
      ta: { translation: 'சென்று வருகிறேன்', pronunciation: 'Sendru varugirean' },
      kn: { translation: 'ಹೋಗಿ ಬರುತ್ತೇನೆ', pronunciation: 'Hōgi baruttēne' },
      ml: { translation: 'പോയി വരാം', pronunciation: 'Pōyi varām' },
      bn: { translation: 'বিদায়', pronunciation: 'Biday' },
      mr: { translation: 'निरोप', pronunciation: 'Nirop' },
      gu: { translation: 'આવજો', pronunciation: 'Āvajō' },
      pa: { translation: 'ਅਲਵਿਦਾ', pronunciation: 'Alavidā' },
      ur: { translation: 'خدا حافظ', pronunciation: 'Khuda Hafiz' },
      fr: { translation: 'Au revoir', pronunciation: 'oh-ruh-vwahr' },
      de: { translation: 'Auf Wiedersehen', pronunciation: 'owf vee-der-zane' },
      es: { translation: 'Adiós', pronunciation: 'ah-dyohs' },
      it: { translation: 'Arrivederci', pronunciation: 'ah-ree-veh-dair-chee' },
      pt: { translation: 'Adeus', pronunciation: 'ah-deh-oosh' },
      ru: { translation: 'До свидания', pronunciation: 'Do svidaniya' },
      'zh-CN': { translation: '再见', pronunciation: 'Zàijiàn' },
      ja: { translation: 'さようなら', pronunciation: 'Sayounara' },
      ko: { translation: '안녕히 가세요', pronunciation: 'Annyeonghi gaseyo' },
      ar: { translation: 'مع السلامة', pronunciation: 'Ma\'as salama' }
    }
  },
  {
    english: 'Please',
    category: 'Expressions',
    alternatives: ['Kindly', 'If you please'],
    translations: {
      hi: { translation: 'कृपया', pronunciation: 'Kripaya' },
      te: { translation: 'దయచేసి', pronunciation: 'Dayachesi' },
      ta: { translation: 'தயவுசெய்து', pronunciation: 'Dayavuseydu' },
      kn: { translation: 'ದಯವಿಟ್ಟು', pronunciation: 'Dayavittu' },
      ml: { translation: 'ദയവായി', pronunciation: 'Dayavayi' },
      bn: { translation: 'দয়া করে', pronunciation: 'Doya kore' },
      mr: { translation: 'कृपया', pronunciation: 'Kripayā' },
      gu: { translation: 'મહેરબાની કરીને', pronunciation: 'Maherabānī karīne' },
      pa: { translation: 'ਕਿਰਪਾ ਕਰਕੇ', pronunciation: 'Kirapā karakē' },
      ur: { translation: 'براہ کرم', pronunciation: 'Baraye Meharbani' },
      fr: { translation: 'S\'il vous plaît', pronunciation: 'seel voo pleh' },
      de: { translation: 'Bitte', pronunciation: 'bit-tuh' },
      es: { translation: 'Por favor', pronunciation: 'por fah-vor' },
      it: { translation: 'Per favore', pronunciation: 'pair fah-voh-reh' },
      pt: { translation: 'Por favor', pronunciation: 'poor fah-voor' },
      ru: { translation: 'Пожалуйста', pronunciation: 'Pozhaluysta' },
      'zh-CN': { translation: '请', pronunciation: 'Qǐng' },
      ja: { translation: 'お願いします', pronunciation: 'Onegai shimasu' },
      ko: { translation: '부탁합니다', pronunciation: 'Butakhabnida' },
      ar: { translation: 'من فضلك', pronunciation: 'Min fadlika' }
    }
  }
];
