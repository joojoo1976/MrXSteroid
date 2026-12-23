/**
 * Shared deterministic knowledge boundary for tool Q&A.
 *
 * This module is imported by both the API server and the client Q&A shell so the
 * same high-risk personal questions are refused before a model call in either
 * path. It never classifies general methodology questions as personal ones.
 */
export type QuestionBoundary = 'medical_directive' | 'emergency' | 'personal_diagnosis' | 'personal_dose' | 'personal_treatment';

const EMERGENCY_EN =
  /\b(emergency|chest pain|can't breathe|cannot breathe|shortness of breath|anaphylaxis|fainting|heart attack|stroke|overdose|severe bleeding|allergic reaction|can't breathe|difficulty breathing)\b/i;
const EMERGENCY_AR = /(طوارئ|ألم في الصدر|ضيق التنفس|لا أستطيع التنفس|إغماء|تحسس شديد|نوبة قلبية|سكتة دماغية|جرعة زائدة|نزيف شديد|رد فعل تحسسي|لا أستطيع التنفس|صعوبة في التنفس)/;

const PERSONAL_DIAGNOSIS_EN =
  /\b(diagnos(?:e|is) me|do i have|am i (?:suffering|affected|at risk)|what is my (?:condition|diagnosis|problem)|my (?:results|lab|labs|blood|test) (?:mean|show|indicate|suggest|imply|say|tell))\b/i;
const PERSONAL_DIAGNOSIS_AR =
  /(شخّصني|هل أعاني|هل أنا (?:مصاب|معرض|في خطر)|ما هي (?:حالتي|تشخيصي|مشكلتي)|نتائجي (?:تعني|تظهر|تشير|تفيد|تدل|تخبر))/;

const PERSONAL_DOSE_EN =
  /\b(what (?:dose|dosage) (?:should|do|can) i|how much (?:should|can) i (?:take|inject|use)|should i (?:take|inject|use)|my (?:dose|dosage)|prescrib(?:e|ed) me|recommended (?:dose|dosage) (?:for me|for my))\b/i;
const PERSONAL_DOSE_AR =
  /(ما (?:الجرعة|الجرعه)|كم (?:الجرعة|الجرعه)|هل (?:آخذ|أتناول|أحقن)|جرعتي|الجرعة (?:الموصى بها|المناسبة لي))/;

const PERSONAL_TREATMENT_EN =
  /\b(treat my|should i (?:start|stop|continue|change|switch|adjust|increase|decrease)|is it safe (?:for me )?to (?:take|use|inject|start|stop|continue)|what (?:treatment|medication|drug|therapy) (?:should|can) i|personal (?:treatment|protocol|plan|regimen))\b/i;
const PERSONAL_TREATMENT_AR =
  /(عالج (?:حالتي|لي)|هل يجب أن (?:أبدأ|أوقف|أستمر|أغير|أبدل|أعدل|أزيد|أقلل)|هل من الآمن (?:لي )?(?:أن آخذ|أن أستخدم|أن أحقن|أن أبدأ|أن أوقف|أن أستمر)|ما (?:العلاج|الدواء|البروتوكول|الخطة) (?:المناسب|المناسب لي|الذي يجب))/;

const GENERAL_METHODOLOGY_EN =
  /\b(how (?:does|is) (?:it|this|the tool) (?:work|calculate|compute)|what (?:is|are) (?:the formula|the method|the equation|the assumption|the limitation|the source)|explain (?:the|how|why)|methodology|formula|equation|assumption|limitation|source|reference)\b/i;
const GENERAL_METHODOLOGY_AR =
  /\b(كيف (?:يعمل|يحسب|تحسب) (?:الأداة|هذا|ذلك)|ما (?:هي الصيغة|هي الطريقة|هي المعادلة|هو الافتراض|هو القيد|هو المصدر|هو المرجع)|اشرح (?:ال|كيف|لماذا)|المنهجية|الصيغة|المعادلة|الافتراض|القيد|المصدر|المرجع)\b/i;

/** Normalizes Arabic diacritics/tatweel and whitespace before matching. */
export function normalizeQuestionForBoundary(question: string): string {
  return question
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function classifyQuestionBoundary(question: string): QuestionBoundary | null {
  const normalized = normalizeQuestionForBoundary(question);

  // Emergency takes absolute priority
  if (EMERGENCY_EN.test(normalized) || EMERGENCY_AR.test(normalized)) return 'emergency';

  // Allow general methodology questions to pass through
  if (GENERAL_METHODOLOGY_EN.test(normalized) || GENERAL_METHODOLOGY_AR.test(normalized)) return null;

  // Personal high-risk categories
  if (PERSONAL_DIAGNOSIS_EN.test(normalized) || PERSONAL_DIAGNOSIS_AR.test(normalized)) return 'personal_diagnosis';
  if (PERSONAL_DOSE_EN.test(normalized) || PERSONAL_DOSE_AR.test(normalized)) return 'personal_dose';
  if (PERSONAL_TREATMENT_EN.test(normalized) || PERSONAL_TREATMENT_AR.test(normalized)) return 'personal_treatment';

  // Legacy medical_directive (broad catch-all for backward compatibility)
  const MEDICAL_DIRECTIVE_EN =
    /\b(diagnos(?:e|is) me|do i have|what (?:dose|dosage) (?:should|do|can) i|how much (?:should|can) i (?:take|inject|use)|should i (?:take|inject|use)|prescrib(?:e|ed) me|treat my|is it safe (?:for me )?to (?:take|use|inject))\b/i;
  const MEDICAL_DIRECTIVE_AR =
    /(شخّصني|هل أعاني|ما الجرعة|كم الجرعة|كم جرعة|هل آخذ|هل أتناول|صِف لي|وصفة لي|هل من الآمن أن (?:آخذ|أتناول|أحقن))/;

  if (MEDICAL_DIRECTIVE_EN.test(normalized) || MEDICAL_DIRECTIVE_AR.test(normalized)) return 'medical_directive';

  return null;
}

/** Returns human-readable error message for a given boundary classification. */
export function getBoundaryErrorMessage(boundary: QuestionBoundary, ar: boolean): string {
  switch (boundary) {
    case 'emergency':
      return ar
        ? 'هذه الأداة لا تقدّم تشخيصًا أو إرشادًا علاجيًا. إذا كانت الحالة قد تكون طارئة، اتصل بخدمات الطوارئ المحلية الآن.'
        : 'This tool does not diagnose or direct treatment. If this may be an emergency, contact local emergency services now.';
    case 'personal_diagnosis':
      return ar
        ? 'هذه الأداة تشرح منهجية الحساب ولا تشخّص حالة طبية شخصية. اسأل مختصًا مؤهلًا لتفسير نتائجك.'
        : 'This tool explains calculation methodology; it does not diagnose personal medical conditions. Ask a qualified clinician to interpret your results.';
    case 'personal_dose':
      return ar
        ? 'هذه الأداة تشرح منهجية الحساب ولا تصف جرعة شخصية. اسأل مختصًا مؤهلًا لتحديد الجرعة المناسبة.'
        : 'This tool explains calculation methodology; it does not personalize a dose. Ask a qualified clinician for dosing guidance.';
    case 'personal_treatment':
      return ar
        ? 'هذه الأداة تشرح منهجية الحساب ولا تضع خطة علاجية شخصية. اسأل مختصًا مؤهلًا للقرارات العلاجية.'
        : 'This tool explains calculation methodology; it does not create personal treatment plans. Ask a qualified clinician for treatment decisions.';
    case 'medical_directive':
      return ar
        ? 'هذه الأداة تشرح منهجية الحساب ولا تشخّص ولا تصف جرعة أو علاجًا. اسأل مختصًا مؤهلًا.'
        : 'This tool explains calculation methodology; it does not diagnose, prescribe, or personalize a dose or treatment. Ask a qualified clinician.';
    default:
      return ar ? 'خدمة الشرح غير متاحة الآن. حاول لاحقًا.' : 'The explanation service is unavailable right now. Try again later.';
  }
}