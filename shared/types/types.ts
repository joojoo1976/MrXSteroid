

export enum Language {
  AR = 'ar',
  EN = 'en'
}



export enum Currency {
  USD = 'USD',
  EGP = 'EGP',
  SAR = 'SAR'
}

export enum Theme {
  LIGHT  = 'light',
  DARK   = 'dark',
  SYSTEM = 'system',
}

export enum Page {
  HOME = 'home',
  MACRO = 'macro',
  BODYFAT = 'bodyfat',
  INJECTION = 'injection',
  HALFLIFE = 'halflife',
  LAB = 'lab',
  GENETIC = 'genetic',
  CYCLE_ARCHITECT = 'cycle',
  MASTER_CALCULATOR = 'master-calculator',
  BMR_TDEE = 'bmr-tdee',
  PROTEIN_NEEDS = 'protein-needs',
  WATER_INTAKE = 'water-intake',
  SMART_LANDING = 'smart-landing',
  LOGIN = 'login',
  SIGNUP = 'signup',
  PROFILE = 'profile',
  MEDICAL_DISCLAIMER = 'medical_disclaimer',
  RESET_PASSWORD = 'reset_password',
  CHECKOUT = 'checkout',
  DASHBOARD = 'dashboard',
  DIAGNOSTIC = 'diagnostic',
  ABOUT = 'about',
  SITEMAP = 'sitemap',
  ACCESSIBILITY = 'accessibility',
  GDPR = 'gdpr',
  CCPA = 'ccpa',
  BLOG = 'blog',
  SHIPPING_POLICY = 'shipping_policy',
  RETURN_POLICY = 'return_policy',
  COOKIE_POLICY = 'cookie_policy',
  SUPPORT = 'support',
  CAREERS = 'careers',
  FAQ = 'faq',
  CONTACT = 'contact',
  PRIVACY = 'privacy',
  TERMS = 'terms',
  REFUND = 'refund',
  LEGAL_DISCLAIMER_PAGE = 'legal_disclaimer_page',
  PAYMENT_SUCCESS = 'payment_success',
  PAYMENT_CANCEL = 'payment_cancel',
  PAYMENT_PENDING = 'payment_pending',
  REPRESENTATIVE = 'representative',
  ADMIN_DASHBOARD = 'admin_dashboard',
  ADMIN_ANALYTICS = 'admin-analytics',
  PAYMENT_DIAGNOSTIC = 'payment-diagnostic',
  FRAUD_ENGINE = 'evaluate-risk',
  AUTH_CALLBACK = 'auth_callback',
  PAYMENT_CONFIG_DIAGNOSTIC = 'payment-config-diagnostic',
  TIMELINE = 'timeline',
  HPTA_RECOVERY = 'hpta-recovery',
  PCT_TIMING = 'pct-timing',
  AROMATIZATION_RISK = 'aromatization-risk',
  HCG_SERM_PROTOCOL = 'hcg-serm-protocol',
  AFFILIATE = 'affiliate',
  MULTI_ESTER_PK = 'multi-ester-pharmacokinetics',
  ESTROGEN_PROLACTIN = 'estrogen-prolactin',
  BLOODWORK_ANALYZER = 'bloodwork-analyzer',
  SIDE_EFFECT_TRACKER = 'side-effect-tracker',
  INJECTION_SITE_ROTATOR = 'injection-site-rotator',
  COMPOUND_STACK_BUILDER = 'compound-stack-builder',
  PROGRESS_TRACKER = 'progress-tracker',
  CALORIE_ADJUSTER = 'calorie-adjuster',
  MACRO_OPTIMIZER = 'macro-optimizer',
  WATER_RETENTION = 'water-retention',
  SHBG_MODULATOR = 'shbg-modulator',
  HALF_LIFE_CALCULATOR = 'half-life-calculator',
  DRUG_INTERACTION = 'drug-interaction',
  HPTA_RECOVERY_MONITOR = 'hpta-recovery-monitor',
  CARDIO_MONITOR = 'cardio-monitor',
  GENETIC_POTENTIAL = 'genetic-potential',
  PEPTIDE_PROTOCOL = 'peptide-protocol',
  HALF_LIFE_STACKER = 'half-life-stacker',
  TRT_OPTIMIZATION = 'trt-optimization',
  BLOODWORK_INTERPRETER = 'bloodwork-interpreter',
  DRUG_INTERACTION_PRO = 'drug-interaction-pro',
  INJECTION_PAIN = 'injection-pain',
  ESTER_CONVERSION = 'ester-conversion',
  STACKING_SYNERGY = 'stacking-synergy',
  SIDE_EFFECT_EARLY_WARNING = 'side-effect-early-warning',
  CYCLE_COST_CALCULATOR = 'cycle-cost-calculator',
  CYCLE_LENGTH_OPTIMIZER = 'tool-031-cycle-length-optimizer',
  ADVANCED_PCT_PLANNER = 'tool-032-advanced-pct-planner',
  BLOODWORK_TREND_ANALYZER = 'tool-033-bloodwork-trend-analyzer',
  COMPOUND_CLEARANCE = 'tool-034-compound-clearance',
HORMONE_CONVERSION = 'tool-035-hormone-conversion',

  INJECTION_SCHEDULE = 'tool-036-injection-schedule',
  SIDE_EFFECT_PROBABILITY = 'tool-037-side-effect-probability',
  STACK_COMPATIBILITY = 'tool-038-stack-compatibility',
  LIVER_ENZYME_TRACKER = 'tool-039-liver-enzyme-tracker',
  LIPID_PROFILE_OPTIMIZER = 'tool-040-lipid-profile-optimizer',

  HEMATOCRIT_MONITOR = 'tool-041-hematocrit-monitor',
  ESTROGEN_MANAGEMENT = 'tool-042-estrogen-management',
  PROLACTIN_MANAGEMENT = 'tool-043-prolactin-management',
  DHT_SIDE_EFFECTS = 'tool-044-dht-side-effects',
  CYCLE_BREAK_PLANNER = 'tool-045-cycle-break-planner',

  TRT_LIFETIME = 'tool-046-trt-lifetime',
  FERTILITY_PRESERVATION = 'tool-047-fertility-preservation',
  CARDIOVASCULAR_RISK = 'tool-048-cardiovascular-risk',
  BONE_DENSITY = 'tool-049-bone-density',
  MENTAL_HEALTH = 'tool-050-mental-health',

  PEPTIDE_DOSAGE_CALCULATOR = 'tool-051-peptide-dosage-calculator',
  GROWTH_HORMONE_PROTOCOL_PLANNER = 'tool-052-growth-hormone-protocol-planner',
  INSULIN_CONVERSION_CALCULATOR = 'tool-053-insulin-conversion-calculator',
  GLUCOSE_TRACKER = 'tool-054-glucose-tracker',
  INSULIN_SENSITIVITY_OPTIMIZER = 'tool-055-insulin-sensitivity-optimizer',

  MINI_PCT_CALCULATOR = 'tool-056-mini-pct-calculator',
  FREE_TESTOSTERONE_MANAGER = 'tool-057-free-testosterone-manager',
  ANDROGENIC_BALANCE_CALCULATOR = 'tool-058-androgenic-balance-calculator',
  ANDROGEN_RECEPTOR_OPTIMIZER = 'tool-059-androgen-receptor-optimizer',
  FIVE_ALPHA_CONVERSION_CALCULATOR = 'tool-060-5-alpha-conversion-calculator',

  HAIR_LOSS_TRACKER = 'tool-061-hair-loss-tracker',
  PROSTATE_HEALTH_MANAGER = 'tool-062-prostate-health-manager',
  TESTICULAR_SUPPRESSION_CALCULATOR = 'tool-063-testicular-suppression-calculator',
  SPERM_PRODUCTION_OPTIMIZER = 'tool-064-sperm-production-optimizer',
  AROMATASE_CONVERSION_CALCULATOR = 'tool-065-aromatase-conversion-calculator',

  ESTROGEN_SENSITIVITY_MANAGER = 'tool-066-estrogen-sensitivity-manager',
  ESTROGEN_BALANCE_CALCULATOR = 'tool-067-estrogen-balance-calculator',
  GYNECOMASTIA_TRACKER = 'tool-068-gynecomastia-tracker',
  DETOXIFICATION_OPTIMIZER = 'tool-069-detoxification-optimizer',
  OXIDATIVE_STRESS_CALCULATOR = 'tool-070-oxidative-stress-calculator',

  ANTIOXIDANT_MANAGER = 'tool-071-antioxidant-manager',
  SYSTEMIC_INFLAMMATION_CALCULATOR = 'tool-072-systemic-inflammation-calculator',
  IMMUNE_SYSTEM_OPTIMIZER = 'tool-073-immune-system-optimizer',
  BLOOD_PRESSURE_TRACKER = 'tool-074-blood-pressure-tracker',
  ARTERIAL_HEALTH_MANAGER = 'tool-075-arterial-health-manager',

  BLOOD_VISCOSITY_CALCULATOR = 'tool-076-blood-viscosity-calculator',
  NITRIC_OXIDE_OPTIMIZER = 'tool-077-nitric-oxide-optimizer',
  ENDOTHELIAL_HEALTH_MANAGER = 'tool-078-endothelial-health-manager',
  FAT_METABOLISM_CALCULATOR = 'tool-079-fat-metabolism-calculator',
  MITOCHONDRIAL_OPTIMIZER = 'tool-080-mitochondrial-optimizer',

  CELLULAR_AGING_CALCULATOR = 'tool-081-cellular-aging-calculator',
  TELOMERE_MANAGER = 'tool-082-telomere-manager',
  ANTI_AGING_INFLAMMATION_CALCULATOR = 'tool-083-anti-aging-inflammation-calculator',
  COGNITIVE_ENHANCER = 'tool-084-cognitive-enhancer',
  SLEEP_QUALITY_MANAGER = 'tool-085-sleep-quality-manager',

  CORTISOL_STRESS_CALCULATOR = 'tool-086-cortisol-stress-calculator',
  MOOD_OPTIMIZER = 'tool-087-mood-optimizer',
  DOPAMINE_TRACKER = 'tool-088-dopamine-tracker',
  SEROTONIN_MANAGER = 'tool-089-serotonin-manager',
  FEMALE_HORMONE_BALANCE_CALCULATOR = 'tool-090-female-hormone-balance-calculator',

  FEMALE_HEALTH_OPTIMIZER = 'tool-091-female-health-optimizer',
  FEMALE_DOSAGE_CALCULATOR = 'tool-092-female-dosage-calculator',
  MENSTRUAL_CYCLE_MANAGER = 'tool-093-menstrual-cycle-manager',
  PREGNANCY_RISK_CALCULATOR = 'tool-094-pregnancy-risk-calculator',
  SKIN_HEALTH_OPTIMIZER = 'tool-095-skin-health-optimizer',

  HAIR_NAIL_TRACKER = 'tool-096-hair-nail-tracker',
  HYDRATION_BALANCE_CALCULATOR = 'tool-097-hydration-balance-calculator',
  SODIUM_POTASSIUM_MANAGER = 'tool-098-sodium-potassium-manager',
  DIGESTIVE_HEALTH_OPTIMIZER = 'tool-099-digestive-health-optimizer',
  COMPREHENSIVE_REPORT_GENERATOR = 'tool-100-comprehensive-report-generator',
  SARM_TO_AAS_TRANSITION = 'tool-101-sarm-to-aas-transition-bridge-predictor',
  SUBCUTANEOUS_VS_INTRAMUSCULAR = 'tool-102-subcutaneous-vs-intramuscular-pk-modeler',
  RENAL_FUNCTION_HYDRATION = 'tool-103-renal-function-hydration-index',
  THYROID_METABOLIC_RATE = 'tool-104-thyroid-metabolic-rate-dynamics',
  AI_HEALTH_DATA_FUSION = 'tool-105-ai-health-data-fusion-hub',
  GLYCOGEN_SUPERCOMPENSATION_WATER = 'tool-106-glycogen-supercompensation-water-modeler',
  CONTEST_PREP_PEAK_WEEK = 'tool-107-contest-prep-peak-week-manipulator',
  AI_BODY_COMPOSITION_VISION = 'tool-108-ai-body-composition-vision-engine',
  COMPETITION_READINESS_POSING = 'tool-109-competition-readiness-posing-os',
  AI_MEAL_VISION_SCANNER = 'tool-110-ai-meal-vision-scanner',
  SMART_FOOD_MACRO_SUBSTITUTION = 'tool-111-smart-food-macro-substitution',
  FOOD_QUALITY_MICRONUTRIENT_DIVERSITY = 'tool-112-food-quality-micronutrient-diversity-score',
  AI_GROCERY_BASKET_MEAL_COST = 'tool-113-ai-grocery-basket-meal-cost-optimizer',
  RESTAURANT_MACRO_NAVIGATOR = 'tool-114-restaurant-macro-navigator',
  SUPPLEMENT_EVIDENCE_BIO_STACK = 'tool-115-supplement-evidence-bio-stack-navigator',
  NUTRITION_GAP_FASTING_WINDOW = 'tool-116-nutrition-gap-fasting-window-optimizer',
  INTRA_WORKOUT_NUTRIENT_VOLUMIZER = 'tool-117-intra-workout-nutrient-volumizer',
  CNS_RECOVERY_SCORE = 'tool-118-cns-recovery-score',
  TRAINING_VOLUME_HYPERTROPHY_INDEX = 'tool-119-training-volume-hypertrophy-index',
  PROGRESSIVE_OVERLOAD_PREDICTOR = 'tool-120-progressive-overload-predictor',
  MUSCLE_GROUP_RECOVERY_MODELER = 'tool-121-muscle-group-recovery-modeler',
  RPE_RIR_1RM_VELOCITY_MODELER = 'tool-122-rpe-rir-1rm-velocity-modeler',
  JOINT_STRESS_CONNECTIVE_TISSUE_INDEX = 'tool-123-joint-stress-connective-tissue-index',
  DELOAD_FREQUENCY_FATIGUE_MODELER = 'tool-124-deload-frequency-fatigue-modeler',
  FIBER_TYPE_MECHANICAL_TENSION_SCORE = 'tool-125-fiber-type-mechanical-tension-score',
  NEUROMUSCULAR_EXPLOSIVENESS_MODELER = 'tool-126-neuromuscular-explosiveness-modeler',
  AI_DAILY_READINESS_EXPLAINER = 'tool-127-ai-daily-readiness-explainer',
  TRAINING_LOAD_ACUTE_CHRONIC_RATIO = 'tool-128-training-load-acute-chronic-ratio',
  AI_ADAPTIVE_TRAINING_PLANNER = 'tool-129-ai-adaptive-training-planner',
  AI_PLATEAU_DETECTIVE = 'tool-130-ai-plateau-detective',
  TRANSFORMATION_FORECAST_TRAJECTORY = 'tool-131-transformation-forecast-trajectory-engine',
  AI_POSE_FORM_COACH = 'tool-132-ai-pose-form-coach',
  PHYSIQUE_TRAJECTORY_SIMULATOR = 'tool-149-physique-trajectory-simulator',
  PERSONAL_FITNESS_MEMORY_LAYER = 'tool-148-personal-fitness-memory-layer',
  MANUAL_PERFORMANCE_RESULTS_ORGANIZER = 'tool-150-ai-performance-command-center',
  V7_ACCUMULATION_HALF_LIFE_SIMULATOR = 'tool-151-accumulation-half-life-simulator',
  V7_SIDE_EFFECT_TRACKER = 'tool-152-side-effect-tracker',
  V7_INJECTION_SITE_ROTATOR = 'tool-153-injection-site-rotator',
  V7_COMPOUND_STACK_BUILDER = 'tool-154-compound-stack-builder',
  V7_PROGRESS_TRACKER = 'tool-155-progress-tracker',
  V7_WATER_RETENTION = 'tool-156-water-retention',
  V7_MULTI_COMPOUND_HALF_LIFE = 'tool-157-multi-compound-half-life',
  V7_VOLUME_MEASUREMENT = 'tool-158-volume-measurement',
  V7_HALF_LIFE_STACKER = 'tool-159-compound-half-life-stacker',
  V7_GENETIC_POTENTIAL = 'tool-160-genetic-potential',
  V7_PEPTIDE_PROTOCOL = 'tool-161-peptide-protocol-planner',
  V7_ORAL_CYCLE = 'tool-162-oral-cycle-planner',
  V7_TRT_COMPARISON = 'tool-163-trt-optimization-engine',
  V7_LAB_OBSERVATION = 'tool-164-post-cycle-bloodwork-interpreter',
  V7_INTERACTION_RECORD = 'tool-165-drug-interaction-checker-pro',
  V7_PAIN_NOTE = 'tool-166-injection-pain-minimizer',
  V7_ESTER_CONVERSION = 'tool-167-ester-conversion',
  V7_SYNERGY_RECORD = 'tool-168-compound-stacking-synergy',
  V7_EARLY_WARNING = 'tool-169-side-effect-early-warning',
  V7_CYCLE_COST = 'tool-170-cycle-cost',
  V7_CYCLE_INTERVAL = 'tool-171-cycle-length-optimizer',
  V7_BLOODWORK_TREND = 'tool-172-bloodwork-trend-analyzer',
  V7_CLEARANCE_SCENARIO = 'tool-173-compound-clearance',
  V7_HORMONE_CONVERSION = 'tool-174-hormone-conversion',
  V7_SCHEDULE_RECORD = 'tool-175-injection-schedule-planner',
  V7_PROBABILITY_NOTE = 'tool-176-side-effect-probability',
  V7_COMPATIBILITY_RECORD = 'tool-177-stack-compatibility-checker',
  V7_DHT_OBSERVATION = 'tool-178-dht-side-effect-predictor',
  V7_BREAK_DATES = 'tool-179-cycle-break-planner',
  V7_LIFETIME_NOTE = 'tool-180-trt-lifetime',
  V7_FERTILITY_NOTE = 'tool-181-fertility-preservation-guide',
  V7_CARDIO_NOTE = 'tool-182-cardiovascular-risk-assessor',
  V7_BONE_NOTE = 'tool-183-bone-density-optimizer',
  V7_MOOD_NOTE = 'tool-184-mental-health-monitor',
  V7_PEPTIDE_ARITHMETIC = 'tool-185-peptide-dosage',
  V7_GH_NOTE = 'tool-186-growth-hormone-protocol-planner',
  V7_INSULIN_ARITHMETIC = 'tool-187-insulin-conversion',
  V7_GLUCOSE_LOG = 'tool-188-glucose-tracker',
  V7_ANDROGEN_NOTE = 'tool-189-androgenic-balance',
  V7_RECEPTOR_NOTE = 'tool-190-androgen-receptor-optimizer',
  V7_ESTROGEN_NOTE = 'tool-196-estrogen-sensitivity-manager',
  V7_GYNO_LOG = 'tool-197-gynecomastia-tracker',
  V7_DETOX_NOTE = 'tool-198-detoxification-optimizer',
  V7_OXIDATIVE_LOG = 'tool-199-oxidative-stress',
  V7_ANTIOXIDANT_LOG = 'tool-200-antioxidant-manager',
  V7_INFLAMMATION_NOTE = 'tool-201-systemic-inflammation',
  V7_IMMUNE_NOTE = 'tool-202-immune-system-optimizer',
  V7_ARTERIAL_NOTE = 'tool-203-arterial-health-manager',
  V7_VISCOSITY_LOG = 'tool-204-blood-viscosity',
  V7_NITRIC_NOTE = 'tool-205-nitric-oxide-optimizer',
  V7_ENDOTHELIAL_NOTE = 'tool-206-endothelial-health-manager',
  V7_FAT_VALUE = 'tool-207-fat-metabolism',
  V7_MITO_NOTE = 'tool-208-mitochondrial-optimizer',
  V7_AGING_VALUE = 'tool-209-cellular-aging',
  V7_TELOMERE_NOTE = 'tool-210-telomere-manager',
  V7_ANTI_AGING_NOTE = 'tool-211-anti-aging-inflammation',
  V7_COGNITIVE_NOTE = 'tool-212-cognitive-enhancer',
  V7_CORTISOL_NOTE = 'tool-213-cortisol-stress',
  V7_MOOD_RECORD = 'tool-214-mood-optimizer',
  V7_DOPAMINE_RECORD = 'tool-215-dopamine-tracker',
  V7_SEROTONIN_NOTE = 'tool-216-serotonin-manager',
  V7_FEMALE_BALANCE = 'tool-217-female-hormone-balance',
  V7_FEMALE_HEALTH = 'tool-218-female-health-optimizer',
  V7_FEMALE_ARITHMETIC = 'tool-219-female-dosage',
  V7_MENSTRUAL_RECORD = 'tool-220-menstrual-cycle-manager',
  V7_PREGNANCY_NOTE = 'tool-221-pregnancy-risk',
  V7_SKIN_NOTE = 'tool-222-skin-health-optimizer',
  V7_HAIR_NAIL_LOG = 'tool-223-hair-nail-tracker',
  V7_DIGESTIVE_NOTE = 'tool-224-digestive-health-optimizer',
  V7_REPORT_AGGREGATOR = 'tool-225-comprehensive-report-generator',
  V7_SARM_NOTE = 'tool-226-sarm-to-aas-transition-predictor',
  V7_ROUTE_NOTE = 'tool-227-subq-vs-im-pk-modeler',
  V7_FUSION_RECORD = 'tool-228-health-data-fusion-hub',
  V7_GLYCOGEN_NOTE = 'tool-229-glycogen-supercompensation-modeler',
  V7_PEAK_NOTE = 'tool-230-peak-week-manipulator',
  V7_BODY_REFERENCE = 'tool-231-body-composition-vision-engine',
  V7_MEAL_REFERENCE = 'tool-232-meal-vision-scanner',
  V7_FOOD_LIST = 'tool-233-food-substitution-engine',
  V7_FOOD_NOTE = 'tool-234-food-quality-score',
  V7_BASKET_RECORD = 'tool-235-grocery-basket-optimizer',
  V7_RESTAURANT_NOTE = 'tool-236-restaurant-macro-navigator',
  V7_INTRA_NOTE = 'tool-237-intra-workout-volumizer',
  V7_FIBER_NOTE = 'tool-238-fiber-type-adaptation-score',
  V7_RECONSTITUTION_NOTE = 'tool-239-peptide-reconstitution',
  V7_DENSITY_ARITHMETIC = 'tool-240-raw-powder-density-engine',
  V7_SOLVENT_ARITHMETIC = 'tool-241-solvent-ratio',
  V7_ANALYSIS_CONVERSION = 'tool-242-dosage-unit-conversion-engine',
  V7_OIL_NOTE = 'tool-243-carrier-oil-viscosity-estimator',
  V7_YIELD_ARITHMETIC = 'tool-244-purity-yield-estimator',
  V7_STORAGE_NOTE = 'tool-245-storage-stability-estimator',
  V7_CHEMISTRY_NOTE = 'tool-246-homebrew-chemistry',
  V7_HABIT_RECORD = 'tool-247-habit-intelligence-coach',
  V7_SAFETY_CHECK = 'tool-248-safety-gate-emergency-protocol',
  V7_EVIDENCE_QUERY = 'tool-249-scientific-evidence-explorer',
  V7_MEMORY_RECORD = 'tool-250-personal-fitness-memory-layer',
  V7_SCENARIO_NOTE = 'tool-251-physique-trajectory-simulator',
  V7_COMMAND_AGGREGATOR = 'tool-252-command-center',
  V7_ALPHA_ARITHMETIC = 'tool-191-5-alpha-conversion',
  V7_HAIR_LOG = 'tool-192-hair-loss-tracker',
  V7_PROSTATE_LOG = 'tool-193-prostate-health-manager',
  V7_SUPPRESSION_NOTE = 'tool-194-testicular-suppression',
  V7_SPERM_NOTE = 'tool-195-sperm-production-optimizer',
  EMERGENCY_WARNING_SIGNS_CHECKLIST = 'tool-146-ai-safety-gate-emergency-protocol',
  SCIENTIFIC_EVIDENCE_EXPLORER = 'tool-147-scientific-evidence-explorer',
  REP_TEMPO_VELOCITY_LOSS_ANALYZER = 'tool-133-rep-tempo-velocity-loss-analyzer',
  MOBILITY_MOVEMENT_SYMMETRY_SCREEN = 'tool-134-mobility-movement-symmetry-screen',
  EXERCISE_SUBSTITUTION_AI = 'tool-135-exercise-substitution-ai',
  PHYSIQUE_GOLDEN_RATIO_SCORE = 'tool-136-physique-golden-ratio-score',
  PEPTIDE_HORMONE_RECONSTITUTION_CALCULATOR = 'tool-137-peptide-hormone-reconstitution-calculator',
  RAW_POWDER_DENSITY_OIL_FORMULATION_ENGINE = 'tool-138-raw-powder-density-oil-formulation-engine',
  SOLVENT_EMULSIFIER_RATIO_CALCULATOR = 'tool-139-solvent-emulsifier-ratio-calculator',
  DOSAGE_UNIT_CONVERSION_ENGINE = 'tool-140-dosage-unit-conversion-engine',
  HABIT_INTELLIGENCE_CONSISTENCY_COACH = 'tool-145-habit-intelligence-consistency-coach',
  STORAGE_STABILITY_THERMAL_DEGRADATION_ESTIMATOR = 'tool-143-storage-stability-thermal-degradation-estimator',
  HOMEBREW_CHEMISTRY_CALCULATOR = 'tool-144-homebrew-chemistry-calculator',
  COMPOUND_PURITY_ACTIVE_YIELD_ESTIMATOR = 'tool-142-compound-purity-active-yield-estimator',
  CARRIER_OIL_VISCOSITY_SYRINGE_PRESSURE = 'tool-141-carrier-oil-viscosity-syringe-pressure',
  BMI = 'bmi',
  ONE_REP_MAX = 'one-rep-max',
  STRENGTH_STANDARDS = 'strength-standards',
  REST_TIMER = 'rest-timer',
}

export type ProductVariant = 'digital' | 'paperback' | 'hardcover' | 'bundle' | 'coaching' | 'coaching_plus' | 'bundle_plus' | 'digital_plus';
export type ShippingZone = 'egypt' | 'global';

export interface CheckoutState {
  variant: ProductVariant;
  quantity: number;
  shippingZone: ShippingZone;
}

export interface PricingTier {
  id: ProductVariant;
  name: string;
  price: number;
  originalPrice?: string;
  description: string;
  features: string[];
  buttonText: string;
  isPopular?: boolean;
  popularLabel?: string;
  requiresShipping: boolean;
  requiresBodyStats: boolean;
  includesEbook: boolean;
  includesAudiobook: boolean;
  includesCoaching: boolean;
  selectedLanguage?: 'en' | 'ar';
  selectedLocation?: 'EG' | 'GLOBAL';
  egpPrice?: number;
  usdPrice?: number;
}

export interface TargetAudience {
  title: string;
  description: string;
  iconKey: 'athlete' | 'women' | 'coach' | 'truth' | 'shield';
}

export interface FeatureItem {
  title: string;
  description: string;
  iconKey: string;
}

export interface BenefitItem {
  title: string;
  description: string;
  iconKey: 'time' | 'science' | 'shield' | 'source' | 'health' | 'guide' | 'truth' | 'roi' | 'safety' | 'simplified' | 'smart' | 'chart' | 'exit' | 'women' | 'injection' | string;
}

export interface LabTest {
  id: string;
  name: string;
  category: string;
  description: string;
  range: string;
  unit: string;
  min: number;
  max: number;
  elevationMeaning: string;
  lowMeaning: string;
  management: string;
}

export interface SalesNotificationData {
  name: string;
  location: string;
}

export interface TimelinePhaseStats {
  strength: number; // 0-100
  hypertrophy: number; // 0-100
  waterRetention: number; // 0-100
  fatLoss: number; // 0-100
  mood: number; // 0-100
}

export interface TimelinePhase {
  week: string;
  /** Numeric start week — powers the live computation engine. */
  weekStart: number;
  /** Numeric end week — powers the live computation engine. */
  weekEnd: number;
  title: string;
  shortDesc: string;
  /** Premium marketing tagline shown under the title. */
  tagline: string;
  iconKey: 'spark' | 'muscle' | 'trophy' | 'flag' | string;
  stats: TimelinePhaseStats;
  details: {
    biological: string; // What happens inside
    feeling: string; // What user feels
    action: string; // What user should do
    medical: string; // Medical safety & supervision advice
  };
}

export interface Compound {
  id: string;
  name: string;
  nameAr?: string;
  halfLife: number; // in days
  esterWeight?: number; // 0.0 - 1.0 (percentage of active hormone)
  tips?: string[];
  warnings?: string[];
  medicalAlert?: string;
  medicalAlertAr?: string;
}

export interface InjectionLog {
  siteId: string;
  date: number; // Timestamp
  note?: string;
}

export interface InjectionSite {
  id: string;
  name: string;
  category: string;
  view: 'front' | 'back';
  needle: string;
  volume: string;
  recoveryDays: number; // How long until green again
  riskLevel: 'Low' | 'Medium' | 'High';
  warning?: string;
  description: string;
  steps?: string[]; // Detailed instructions
  painLevel?: string; // e.g. "Low (2/10)"
  bestFor?: string; // e.g. "High Volume, Oil Based"
  // SVG Coordinates for the heatmap
  pathD: string; // SVG Path Data
  icon?: string; // e.g. "💉"
  advice?: string; // e.g. "Rotation is key..."

  // Deep Intelligence Anatomy Schema (bilingual in ar/en content files)
  muscleType?: 'Small' | 'Medium' | 'Large';
  nearbyStructures?: string; // Nerves/vessels warning text
  landmarks?: string; // Anatomical landmarks explanation
  needleSpecs?: string; // Detailed needle recommendation (descriptive tail)
  needleGauge?: string; // e.g. "25–27G"
  needleLengthInch?: number[]; // e.g. [1, 1.5] — min/max in inches, or single value
  depthInch?: number; // Max penetration depth in inches (e.g. 0.5, 1.5) for dynamic unit display
  maxVolumeMl?: number; // Numeric max volume for unit conversion
  absorptionRate?: number; // Bioavailability % (0-100)
  angleDepth?: string; // e.g. "90° perpendicular"
  rotationAdvice?: string; // Recovery & rotation advice
  precautions?: string[]; // Safety & aspiration rules
}

export interface FaqItem {
  question: string;
  answer: string;
  category: 'safety' | 'general' | 'legal' | 'women' | 'strategy';
}

export interface MealItem {
  item: string;
  amount: string;
}

export interface DailyMeal {
  mealName: string;
  foods: MealItem[];
  steps?: string[];
}

export interface QuizOption {
  text: string;
  score: number; // 0 for not ready, 1 for potentially ready
}

export interface QuizQuestion {
  question: string;
  options: QuizOption[];
}

export interface QuizContent {
  title: string;
  subtitle: string;
  startBtn: string;
  questions: QuizQuestion[];
  questionLabel: string;
  totalLabel: string;
  retakeBtn: string;
  ctaPricingLabel: string;
  discountCodeLabel: string;
  discountCopiedLabel: string;
  discountHint: string;
  results: {
    natural: {
      title: string;
      badge: string;
      desc: string;
      cta: string;
    };
    enhanced: {
      title: string;
      badge: string;
      desc: string;
      cta: string;
      discountPrefix: string;
    };
  };
}

export interface IQQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DailyIQContent {
  title: string;
  subtitle: string;
  challengeLabel: string;
  winTitle: string;
  winDesc: string;
  loseTitle: string;
  loseDesc: string;
  explanationLabel: string;
  copySuccess: string;
  toastCorrect: string;
  couponLabel: string;
  claimBtn: string;
  expiresIn: string;
  comeBackTomorrow: string;
  questions: IQQuestion[];
}

export interface CycleArchitectContent {
  title: string;
  subtitle: string;
  presetsTitle: string;
  configLabel: string;
  unitSystemLabel: string;
  stealthModeLabel: string;
  rotationLabel: string;
  pctLabel: string;
  toggleStealth: string;
  toggleRotation: string;
  togglePct: string;
  stealthAliases: string[];
  rotationSites: string[];
  presets: {
    beginnerBulk: string;
    cutting: string;
    trt: string;
  };
  form: {
    startDateLabel: string;
    compoundLabel: string;
    dosageLabel: string;
    frequencyLabel: string;
    weeksLabel: string;
    halfLifeLabel: string; // Added for PCT calc
    addCompoundBtn: string;
    removeBtn: string;
    frequencies: {
      daily: string;
      eod: string;
      twiceWeekly: string;
      weekly: string;
    };
  };
  premiumLock: {
    lockedTitle: string;
    lockedDesc: string;
    verifyBtn: string;
    exportBtn: string;
    placeholder: string;
    successMsg: string;
    errorMsg: string;
    demoHint: string;
  };
  pctEventSummary: string;
  pctEventDescription: string;
  stealthPctAlias: string;
}



export interface ContentStrings {
  // Auth
  gatekeeperTitle?: string;
  gatekeeperSubtitle?: string;
  gatekeeperBtn?: string;
  loginSuccess?: string;
  signupSuccess?: string;
  invalidCredentials?: string;
  confirmPasswordLabel?: string;
  loginLockoutMessage?: string;
  emailPlaceholder?: string;
  passwordPlaceholder?: string;
  usernamePlaceholder?: string;
  fullNamePlaceholder?: string;
  logout?: string; // Add logout here
  welcomeUser?: string; // Optional: for 'Welcome, User'
  forgotPassword?: string;
  resetPassword?: string;
  sendResetLink?: string;
  newPassword?: string;
  confirmNewPassword?: string;
  passwordResetSuccess?: string;
  passwordResetError?: string;
  emailSentSuccess?: string;
  backToLogin?: string;
  resetPasswordTitle?: string;
  resetPasswordDesc?: string;

  // Navigation & Tools
  navAiTools: string;
  navPremiumResources: string;
  navFeatures: string;
  navToolNames: {
    macro: string;
    bodyfat: string;
    injection: string;
    halflife: string;
    lab: string;
    genetic: string;
    cycleArchitect: string;
  };
  themeNames: {
    light: string;
    dark: string;
    system: string;
  };
  backToHome?: string;
  viewFullDatabase?: string;
  eliteSchedulesTitle?: string;
  eliteSchedulesSubtitle?: string;
  expertProtocol?: string;
  allTopics?: string;
  noFaqsFound?: string;
  resetScan?: string;
  liveData?: string;
  noActiveSchedules?: string;

  // SEO Specific Fields
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];

  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  downloadPreview: string;
  audioPreviewBtn: string;
  authorSection: string;
  authorName: string;
  authorBio?: string;
  featuresTitle?: string;
  sneakPeekTitle: string;
  sneakPeekSubtitle: string;
  unlockText: string;
  buyNow?: string;
  contact?: string;
  copyright?: string;
  features: FeatureItem[];
  testimonials: {
    name: string;
    title: string;
    text: string;
  }[];
  testimonialsTitle: string;
  faqTitle: string;
  faqSubtitle: string;
  faqSearchPlaceholder: string;
  faqCategories: {
    all: string;
    safety: string;
    general: string;
    legal: string;
    women: string;
    strategy: string;
  };
  faqs: FaqItem[];
  privacyPolicy?: string;
  termsOfService?: string;
  refundPolicy?: string;
  legalDisclaimer?: string;
  aboutUs: string;
  legal: string;
  quickLinks: string;
  privacyPolicyContent: string;
  termsOfServiceContent: string;
  refundPolicyContent: string;
  pricingTitle: string;
  pricingSubtitle: string;
  pricingTiers: PricingTier[];
  disclaimerTitle?: string;
  disclaimerTitleCombined?: string;
  disclaimerContent?: string;
  agreeButton?: string;
  disclaimerAcknowledgement?: string;
  importantDisclaimer?: string;
  downloadFullBook: string;
  processing: string;
  purchaseSuccess: string;
  // Checkout & Shipping
  billingAddress?: string;
  shippingAddress?: string;
  city?: string;
  zipCode?: string;
  shippingProvider?: string;
  weight?: string;
  height?: string;
  age?: string;
  goal?: string;
  securePaymentMessage?: string;
  orderSummary?: string;
  subtotal?: string;
  shipping?: string;
  transactionFee?: string;
  total?: string;
  payNow?: string;
  secureCheckout?: string;
  fullName?: string;
  emailAddress?: string;
  checkoutTitle?: string;
  billingDetails?: string;
  paymentMethod?: string;
  cancel?: string;
  loginTitle?: string;
  signupTitle?: string;
  emailLabel?: string;
  passwordLabel?: string;
  nameLabel?: string;
  loginBtn?: string;
  signupBtn?: string;
  noAccount?: string;
  haveAccount?: string;
  usernameLabel?: string;
  profileTitle?: string;


  // Benefits Section
  benefitsTitle: string;
  benefitsSubtitle: string;
  benefits: BenefitItem[];

  // Smart Lab Reference
  labReference: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    noResults: string;
    analyzeBtn: string;
    analyzeTitle: string;
    enterValue: string;
    resultLabel: string;
    status: {
      low: string;
      normal: string;
      high: string;
    };
    categories: {
      all: string;
      hormones: string;
      organs: string;
      blood: string;
      vitamins: string;
      minerals: string;
      thyroid: string;
    };
    labels: {
      whatIsIt: string;
      normalRange: string;
      elevationMeaning: string;
      lowMeaning: string;
      management: string;
      cancel: string;
      high: string;
      low: string;
    };
    tests: LabTest[];
  };

  // New Section
  whoIsTitle: string;
  whoIsSubtitle: string;
  targetAudiences: TargetAudience[];
  whoIsClosing: string;
  whoIsCta: string;


  // About Page
  aboutPageTitle?: string;
  aboutPageContent?: string;
  accessibilityTitle?: string;
  gdprTitle?: string;
  ccpaTitle?: string;
  blogTitle?: string;
  shippingPolicyTitle?: string;
  returnPolicyTitle?: string;
  cookiePolicyTitle?: string;
  complianceLinks?: string;
  commercialLinks?: string;
  generalLinks?: string;
  internationalLegalLinks?: string;
  supportTitle?: string;
  careersTitle?: string;
  faqPageTitle?: string;
  privacyTitle?: string;
  termsTitle?: string;
  refundTitle?: string;
  legalDisclaimerTitle?: string;
  supportLinks?: string;
  pricingPlans: {
    id: ProductVariant;
    name: string;
    description: string;
    features: string[];
    upsellFeatures?: string[];
    cta: string;
  }[];
  checkout: {
    validation: {
      nameRequired: string;
      emailInvalid: string;
      countryRequired: string;
      addressRequired: string;
      cityRequired: string;
      zipRequired: string;
      shippingRequired: string;
      weightRequired: string;
      heightRequired: string;
      termsRequired: string;
    };
    placeholders: {
      fullName: string;
      email: string;
      address: string;
    };
  };
  nav?: {
    home: string;
    about: string;
    macro: string;
    injection: string;
    halflife: string;
    lab: string;
    genetic: string;
    cycle: string;
    sitemap: string;
    login: string;
    signup: string;
  };
  aboutPageStoryTitle?: string;
  aboutPageStory?: string;
  aboutPageMissionTitle?: string;
  aboutPageMission?: string;


  // Contact Page
  contactPageTitle?: string;
  contactPageSubtitle?: string;
  contactFormNamePlaceholder?: string;
  contactFormEmailPlaceholder?: string;
  contactFormMessagePlaceholder?: string;
  contactFormSubjectPlaceholder?: string;
  contactFormSubmit?: string;
  contactFormSuccessMessage?: string;
  contactInfoAddress?: string;
  contactInfoEmail?: string;
  contactInfoPhone?: string;
  contactInfoHours?: string;
  homeLink?: string;
  viewOnMap?: string;

  // Branded Contact Form
  contactOperatorIdentityLabel?: string;
  contactSignalHashLabel?: string;
  contactMissionTypeLabel?: string;
  contactTransmissionReferenceLabel?: string;
  contactTransmissionHeaderLabel?: string;
  toastLocalizationTitle?: string;
  toastLocalizationDesc?: string;
  changeButton?: string;
  errorNetwork?: string;
  errorPayment?: string;
  errorAuth?: string;
  errorUnknown?: string;
  contactMissionPayloadLabel?: string;
  contactExecuteTransmissionBtn?: string;
  contactSynchronizingBtn?: string;
  contactTransmissionReceivedTitle?: string;
  contactTransmissionReceivedDesc?: string;
  contactTransmissionInterrupted?: string;
  contactSocialInstagram?: string;
  contactSocialTwitter?: string;
  contactSocialYoutube?: string;
  contactDirectSecureLine?: string;
  contactSupportCommandCenter?: string;
  contactLeadArchitectLabel?: string;
  contactRelayActiveLabel?: string;
  contactTransmissionProtocolLabel?: string;
  contactEncryptedLabel?: string;
  contactSelectTopicPlaceholder?: string;
  contactTopicGeneral?: string;
  contactTopicOrder?: string;
  contactTopicTechnical?: string;
  contactTopicWholesale?: string;
  contactTopicConsultation?: string;
  contactMedicalDisclaimerTitle?: string;
  contactMedicalDisclaimerCheckbox?: string;
  contactResponseTimeLabel?: string;
  contactGlobalRelayLabel?: string;
  contactSystemStatusLabel?: string;
  contactCopySuccess?: string;
  contactErrorName?: string;
  contactErrorEmail?: string;
  contactErrorSubject?: string;
  contactErrorMessage?: string;
  contactErrorOrderId?: string;
  contactErrorDisclaimer?: string;

  // Support & FAQ Additional
  supportHeroDesc?: string;
  supportSearchPlaceholder?: string;
  supportQuickLinksTitle?: string;
  supportUserGuide?: string;
  supportNotFoundText?: string;
  supportContactDirect?: string;
  supportEmailTitle?: string;
  supportWhatsAppTitle?: string;
  supportHoursTitle?: string;
  supportHoursValue?: string;
  faqAnotherQuestion?: string;
  faqExpertHelpText?: string;
  faqContactBtn?: string;
  faqSupportBtn?: string;
  aboutValueSafety?: string;
  aboutValueScience?: string;
  aboutValueExcellence?: string;
  aboutValueCommunity?: string;
  faqsData?: Array<{ q: string; a: string; category: string }>;
  returnPolicyExchangeAllowed?: string;
  returnPolicyExchangeReason1?: string;
  returnPolicyExchangeReason2?: string;
  returnPolicyExchangeReason3?: string;
  returnPolicyNonReturnable?: string;
  returnPolicyNonReturnableReason1?: string;
  returnPolicyNonReturnableReason2?: string;
  returnPolicyNonReturnableReason3?: string;
  returnPolicyHowToStepsTitle?: string;
  returnPolicyHowToStepsText?: string;
  scheduleData?: {
    id: number;
    phase: string;
    focus: string;
    protocol: string;
    status: string;
    intensity: string;
  }[];
  scheduleTableTitle?: string;
  scheduleTableDescription?: string;
  scheduleHeaders?: {
    phase: string;
    focus: string;
    protocol: string;
    status: string;
  };
  hlTotal?: string;
  hlStartsDay?: string;
  hlRecoveryPower?: string;
  hlDrug?: string;
  hlFirst10Days?: string;
  hlWeeks2to4?: string;
  hlFreq?: string;
  hlNaturalZone?: string;
  hlBlastZone?: string;
  hlPctAdvice?: string;
  hlProtocolLevel?: string;
  hlUltraLevel?: string;
  hlModerateLevel?: string;
  hlLiteLevel?: string;
  hlEffectiveDose?: string;
  hlHalfLifeLabel?: string;
  hlClearanceLabel?: string;
  hlActiveDays?: string;
  hlAvgPeak?: string;
  hlTroughLabel?: string;
  hlClearStack?: string;
  hlClearStackConfirm?: string;
  hlUnitToggleLabel?: string;
  hlMetric?: string;
  hlImperial?: string;

  // Schedule Page (LiveSchedule component)
  scheduleData?: Array<{
    id: string | number;
    phase: string;
    focus: string;
    protocol: string;
    status: 'ACTIVE' | 'PENDING' | 'LOCKED';
    intensity: 'HIGH' | 'EXTREME' | 'MAX' | 'MEDIUM' | 'LOW';
  }>;
  scheduleHeaders?: {
    phase?: string;
    focus?: string;
    protocol?: string;
    status?: string;
    intensity?: string;
  };
  eliteSchedulesSubtitle?: string;
  scheduleTableTitle?: string;
  scheduleTableDescription?: string;

  // Privacy & Terms
  privacyCollectionTitle?: string;
  privacyCollectionDesc?: string;
  privacySecurityTitle?: string;
  privacySecurityDesc?: string;
  privacyRightsTitle?: string;
  privacyRightsDesc?: string;
  privacyComplianceNote?: string;
  termsEligibilityTitle?: string;
  termsEligibilityDesc?: string;
  termsPropertyTitle?: string;
  termsPropertyDesc?: string;
  termsLiabilityTitle?: string;
  termsLiabilityDesc?: string;
  termsAgreeBtn?: string;

  // Landing & Pricing Polish
  landingAvailableIn?: string;
  landingSubtitle?: string;
  landingDescription?: string;
  landingFlashSale?: string;
  landingSavePercentage?: string;
  landingSecurePayment?: string;
  landingClaimDownload?: string;
  landingLiveTrends?: string;
  landingWeekIndex?: string;
  landingTrendsDisclaimer?: string;
  landingExclusiveSecrets?: string;
  landingMoneyBackGuarantee?: string;
  pricingInitialize?: string;
  pricingBestValue?: string;
  pricingBilledInUsd?: string;
  pricingAddCoaching?: string;
  pricingCoachingRate?: string;
  pricingRequiresStats?: string;
  pricingCoachingUnlock?: string;

  // Cookie Consent
  cookieTitle?: string;
  cookieMessage?: string;
  cookieAccept?: string;
  cookieReject?: string;

  medicalDisclaimerPage: {
    title: string;
    sections: {
      title: string;
      content: string;
    }[];
  };

  // Macro Calculator
  calcTitle: string;
  calcSubtitle: string;
  calcFeatures?: { title: string; desc: string }[];
  calcGender: string;
  calcMale: string;
  calcFemale: string;
  calcAge: string;
  calcWeight: string;
  calcHeight: string;
  calcActivity: string;
  calcTrainingStyle: string;
  calcGoal: string;
  calcCalculate: string;
  calcResults: string;
  calcCalories: string;
  calcProtein: string;
  calcCarbs: string;
  calcFats: string;
  calcCta: string;
  calcSmartMode: string;
  calcBodyFat: string;
  calcWater: string;
  calcLiters: string;
  calcRecalculate: string;
  calcHidePlan: string;
  calcShowPlan: string;
  calcGenerateMealPlan: string;
  calcGenerating: string;
  calcMealPlanTitle: string;
  calcMealPlanSubtitle: string;
  calcDisclaimer: string;
  calcTdeeLabel: string;
  calcBmrLabel: string;
  calcTefLabel: string;
  calcBmiStatuses: {
    underweight: string;
    healthy: string;
    overweight: string;
    obese: string;
  };
  calcMealSteps: {
    preheat: string;
    season: string;
    cook: string;
    prepare: string;
    combine: string;
  };

  calcBeastTitle: string;
  calcPredictionTitle: string;
  calcWindowBtn: string;
  calcTrainingTime: string;
  calcTrainingWindows: {
    morning: string;
    afternoon: string;
    evening: string;
    advice: string;
  };
  calcAnalysisLabel: string;
  calcBmiStatusLabel: string;
  calcDistributionTitle: string;
  calcProteinDesc: string;
  calcCarbsDesc: string;
  calcFatsDesc: string;
  calcPredictiveAccuracyVal: string;

  calcShuffleLabel: string;
  calcAwaitingInputLabel: string;
  calcAiEngineLabel: string;
  calcAnalyzingLabel: string;
  calcMetabolicActiveLabel: string;
  calcAnabolicPotentialLabel: string;
  calcBeastNames: {
    cut: string;
    maintain: string;
    bulk: string;
  };
  calcPredictions: {
    cut: string;
    maintain: string;
    bulk: string;
  };
  calcSelectGoal: {
    cut: string;
    maintain: string;
    bulk: string;
    bulking: string;
    cutting: string;
    trt: string;
    sports: string;
  };
  calcMealNames: string[];
  calcActivityLevels: {
    sedentary: string;
    light: string;
    moderate: string;
    active: string;
    veryActive: string;
  };
  calcTrainingStyles: {
    hypertrophy: string;
    strength: string;
    endurance: string;
  };
  calcAiInsightTitle: string;
  calcAiInsightText: string;
  calcPredictiveAccuracy: string;
  calcEcosystemStatus: string;
  calcMealBalanceLabel: string;
  calcRecipeStepsLabel: string;
  calcPatternAnalysisLabel: string;
  calcMetabolicEfficiencyLabel: string;
  calcSimulateBtn: string;
  macroEcosystem: {
    syncStatus: string;
    analysisTitle: string;
    evolutionaryTitle: string;
    aiInsightTitle: string;
    stepsLabel: string;
    ingredientsLabel: string;
  };

  // Body Fat Calculator
  bfTitle: string;
  bfSubtitle: string;
  bfGender: string;
  bfMale: string;
  bfFemale: string;
  bfAge: string;
  bfWeight: string;
  bfHeight: string;
  bfWaist: string;
  bfHip: string;
  bfNeck: string;
  bfCalculate: string;
  bfAnalyzing: string;
  bfCategoryTitle: string;
  bfFormulaNote: string;
  bfPercentageLabel: string;
  bfMassLabel: string;
  bfLeanMassLabel: string;
  bfCalculateMacros: string;
  bfGeneticPotential: string;
  bfAwaitingData: string;
  bfCategories: {
    essential: string;
    athletes: string;
    fitness: string;
    average: string;
    obese: string;
  };
  bfCategoryDescriptions: {
    male: {
      essential: string;
      athletes: string;
      fitness: string;
      average: string;
      obese: string;
    };
    female: {
      essential: string;
      athletes: string;
      fitness: string;
      average: string;
      obese: string;
    };
  };

  // Timeline
  timelineWeekLabel: string;

  // Smart Lab Reference Extra
  labRestartScan: string;
  labClose: string;

  // Genetic Potential Calculator
  geneticCalculator: {
    title: string;
    subtitle: string;
    labels: {
      height: string;
      wrist: string;
      ankle: string;
      bodyFat: string;
      frameSize: string;
      boneThickness: string;
      lowerBody: string;
      shoulders: string;
      chest: string;
      waist: string;
      thigh: string;
      calf: string;
      current: string;
      potential: string;
      analysis: string;
      boundariesLabel: string;
      roadmap: string;
      ffmi: string;
      goldenRatio: string;
      physiqueScore: string;
    };
    modelLabel: string;
    awaitingDataTitle: string;
    frameOptions: {
      small: string;
      medium: string;
      large: string;
    };
    unknownMeasurements: string;
    cta: string;
    reset: string;
    yourBodyType: string;
    resultTitle: string;
    naturalLabel: string;
    enhancedLabel: string;
    differenceLabel: string;
    disclaimer: string;
    unlockMsg: string;
    errorMsg: string;
    caseyExplainTitle: string;
    caseyExplainIntro: string;
    caseyFormulaLabel: string;
    caseyFormula: string;
    caseyStepsTitle: string;
    caseySteps: string[];
    radarLegendTitle: string;
    radarLegendIntro: string;
    radarLegend: { key: string; label: string; note: string }[];
    boundariesIntro: string;
    boundariesDetailsTitle: string;
    boundariesDetails: string[];
    advice: {
      title: string;
      eyebrow: string;
      body: string;
      points: string[];
      footer: string;
    };
    awaitingSubtitle: string;
    currentVsPotential: string;
    potentialCeiling: string;
    bodyTypes: {
      ecto: string;
      meso: string;
      endo: string;
    };
  };

  // Half-Life Visualizer
  adLabel: string;
  halfLifeVisualizer: {
    title: string;
    subtitle: string;
    compoundLabel: string;
    dosageLabel: string;
    durationLabel: string;
    startWeekLabel: string;
    frequencyLabel: string;
    yAxis: string;
    xAxis: string;
    pctZone: string;
    pctStartMsg: string;
    peakLevelMsg: string;
    addToStackBtn: string;
    activeStackTitle: string;
    serumTitle: string;
    peakLabel: string;
    saturationTitle: string;
    stabilityTitle: string;
    estrogenRisk: string;
    prolactinRisk: string;
    riskLevels: {
      low: string;
      med: string;
      high: string;
    };
    emptyStackMsg: string;
    emptyStackDesc: string;
    hazardWarning: string;
    effectiveDoseLabel?: string;
    halfLifeInfoLabel?: string;
    clearanceInfoLabel?: string;
    peakTimelineTitle?: string;
    compoundBreakdownTitle?: string;
    clearanceChartLabel?: string;
    scheduleData?: any;
    compounds: Compound[];
    frequencies: {
      ed: string;
      eod: string;
      e3d: string;
      e7d: string;
    };
    tooltipDay: string;
    tooltipLevel: string;
    tooltipPctReady: string;
    tooltipWait: string;
    tooltipInject: string;
    analysis?: {
      title: string;
      prosTitle: string;
      consTitle: string;
      adviceTitle: string;
      stabilityAdviceTitle: string;
      safetyAdviceTitle: string;
      pctTableTitle: string;
      pros: string[];
      cons: string[];
      advice: string;
      pctNote: string;
      protocolLevelLabel: string;
      recoveryPowerLabel: string;
      tableHeaders: {
        compound: string;
        first10Days: string;
        weeks2to4: string;
        frequency: string;
      };
      stabilityExcellent: string;
      stabilityFluctuation: string;
      safetySafe: string;
      safety19nor: string;
      safetyAromatization: string;
      pctStartPrefix: string;
      pctStartSuffix: string;
      pctHeavy: string;
      pct19nor: string;
      pctDaily: string;
      pctEod: string;
      pctNolvadex: string;
      pctClomid: string;
      pctHcg: string;
    };
    metaTitle?: string;
    metaDescription?: string;
    seoContent?: {
      badge: string;
      h2: string;
      intro: string;
      blocks: { h3: string; p: string }[];
      faqTitle: string;
      faq: { q: string; a: string }[];
    };
    consistencyLabel: string;
    mgSerumLabel: string;
    loadLevelLabel: string;
  };

  // Injection Map
  injectionMap: {
    labels: {
      left: string;
      right: string;
      days: string;
      injectionSteps: string;
      selectPoint: string;
      efficiency: string;
      recovery: string;
      bestFor: string;
      painLevel: string;
    };
    featureCards: {
      power: { title: string; desc: string };
      tissue: { title: string; desc: string };
      burn: { title: string; desc: string };
    };
    title: string;
    subtitle: string;
    viewFront: string;
    viewBack: string;
    needleSizeLabel: string;
    maxVolumeLabel: string;
    painLevelLabel: string;
    riskLevelLabel: string;
    recoveryLabel: string;
    lastInjectedLabel: string;
    logInjectionBtn: string;
    suggestBtn: string;
    suggesting: string;
    status: {
      ready: string;
      recovering: string;
      warning: string;
    };
    riskLevel: string;
    tapToExplore: string;
    interactiveMapLabel: string;
    medicalInsightLabel: string;
    riskLevels: {
      low: string;
      high: string;
    };
    goldenHourTitle: string;
    goldenHourDesc: string;
    goldenAdvice: string;
    rotationTrackerTitle: string;
    cumulativeGrowthLabel: string;
    efficiencyLabel: string;
    stimulatedCellsLabel: string;
    rotateHint: string;
    mrxInsightLabel: string;
    closeDetailsBtn: string;
    comfortableSpot: string;

    medicalAdvice: {
      eyebrow: string;
      title: string;
      intro: string;
      points: string[];
      warning: string;
      footer: string;
    };

    deepLabels: {
      sidebarEyebrow: string;
      sidebarTitle: string;
      sidebarSubtitle: string;
      anatomicalLabel: string;
      volumeLabel: string;
      needleLabel: string;
      absorptionLabel: string;
      angleLabel: string;
      rotationLabel: string;
      precautionsLabel: string;
      muscleTypeLabel: string;
      smallMuscle: string;
      mediumMuscle: string;
      largeMuscle: string;
      safetyLabel: string;
      nearNerves: string;
      closeBtn: string;
      selectPointHint: string;
      hoverHint: string;
      measurementLabel: string;
      measurementMetric: string;
      measurementImperial: string;
    };

    sites: InjectionSite[];
  };

  // AI Meal Plan Generator
  mealPlanTitle: string;
  mealPlanBtn: string;
  mealPlanLoading: string;
  mealPlanError: string;

  // Transformation Timeline
  timelineTitle: string;
  timelineSubtitle: string;
  timelinePhases: TimelinePhase[];
  timelineLabels: {
    strength: string;
    hypertrophy: string;
    water: string;
    fatLoss: string;
    mood: string;
    biologicalTitle: string;
    feelingTitle: string;
    actionTitle: string;
    medicalTitle: string;
    phaseLabel: string;
    chartTitle: string;
    chartSubtitle: string;
    // Live computation engine labels
    engineTitle: string;
    engineSubtitle: string;
    startWeightLabel: string;
    bodyFatLabel: string;
    trainingAgeLabel: string;
    trainingNovice: string;
    trainingIntermediate: string;
    trainingAdvanced: string;
    weeklyFatLoss: string;
    weeklyMuscleGain: string;
    cumulativeMuscle: string;
    projectedFatPct: string;
    metric: string;
    imperial: string;
    perWeek: string;
    disclaimer: string;
    // Advanced live predictions (v2)
    heightLabel: string;
    goalProgress: string;
    idealWeightLabel: string;
    timeToIdeal: string;
    projectedEndWeight: string;
    totalFatLoss: string;
    totalMuscleGain: string;
    dailyDeficit: string;
    maintenanceCalories: string;
    bmiLabel: string;
    currentBmi: string;
    projectedBmi: string;
    weeksShort: string;
    targetDate: string;
    withinCycle: string;
    beyondCycle: string;
    liveBadge: string;
    recalculating: string;
    idealWeightReached: string;
    resetDefaults: string;
    copyPlan: string;
    planCopied: string;
    maintenanceMode: string;
    weeklyTitle: string;
    weeklySubtitle: string;
    colWeek: string;
    colWeight: string;
    colBodyFat: string;
    colFatLoss: string;
    colLean: string;
    colCumulativeFat: string;
    colLeanMass: string;
    phaseGroupLabel: string;
    netWeightChange: string;
    avgWeeklyFatLoss: string;
    weeklyExpandHint: string;
    weeklyBfTrajectory: string;
    // Body-composition quality twin card (live muscular × fat analysis)
    compositionCardTitle: string;
    compositionCardSubtitle: string;
    compositionMuscle: string;
    compositionFat: string;
    compositionRatio: string;
    compositionQuality: string;
    compositionMetabolism: string;
    compositionProjected: string;
    compositionZoneExcellent: string;
    compositionZoneGood: string;
    compositionZoneFair: string;
    compositionZoneImprove: string;
    metabolicEfficient: string;
    metabolicBalanced: string;
    metabolicSluggish: string;
    // UI chrome / badges — localized instead of inline ternaries
    appliedBiologyBadge: string;
    statDetailedPhases: string;
    statLiveProjections: string;
    statExpertTips: string;
    unitSystemLabel: string;
    bfMilestones: string;
    expertTipBadge: string;
    medicalSupervisionBadge: string;
    prevPhaseAria: string;
    nextPhaseAria: string;
    muscleFatTitle: string;
    leanMassLabel: string;
    fatMassLabel: string;
    weeklyUnitShort: string;
  };
  // Explanatory layer — "how to read" guide + per-part info popovers
  timelineGuide?: {
    title: string;
    subtitle: string;
    toggle: string;
    dismiss: string;
    steps: { title: string; text: string }[];
    engine: { title: string; text: string; caption: string };
    chart: { title: string; text: string; caption: string };
    phase: { title: string; text: string; caption: string };
    weekly: { title: string; text: string; caption: string };
  };
  timeUnits: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  // Smart Coach — live verdicts derived from the prediction engine
  timelineCoach?: {
    title: string;
    subtitle: string;
    goalTitle: string;
    deficitTitle: string;
    compositionTitle: string;
    nutritionTitle: string;
    verdictInCycle: string;
    verdictBeyond: string;
    verdictReached: string;
    verdictMaintain: string;
    deficitMild: string;
    deficitModerate: string;
    deficitAggressive: string;
    bfLean: string;
    bfModerate: string;
    bfHigh: string;
    proteinNovice: string;
    proteinIntermediate: string;
    proteinAdvanced: string;
    milestoneNext: string;
    milestoneDone: string;
    noMilestone: string;
  };
  offerExpired: string;
  heroEditions: Record<Language, string>;

  // Sales Toast
  salesToast: {
    purchased: string;
    verified: string;
    justNow: string;
    fromLabel: string;
  };

  // Audio Player
  audioPlayer: {
    title: string;
    subtitle: string;
    duration: string;
  };

  // AI Chat
  aiChat: {
    fabLabel: string;
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    disclaimer: string;
    welcomeMessage: string;
    label: string;
    suggestions: string[];
  };

  // Readiness Quiz
  quiz: QuizContent;

  // Daily IQ Challenge
  dailyIQ: DailyIQContent;

  // Common Abbreviations & Units
  units: {
    mg: string;
    oz: string;
    g: string;
    ml: string;
    kcal: string;
    days: string;
    weeks: string;
    percentage: string;
    liters: string;
    ed: string;
    eod: string;
    twiceWeekly: string;
    weekly: string;
  };

  // Cycle Architect (NEW)
  cycleArchitect: CycleArchitectContent;
  checkoutAgree: string;
  disclaimerStep1Title?: string;
  disclaimerStep2Title?: string;
  disclaimerStep3Title?: string;
  nextStepLabel?: string;
  ageVerificationRequired?: string;
  ageVerificationDesc?: string;
  medicalDisclaimerPoint1?: string;
  medicalDisclaimerPoint2?: string;
  medicalDisclaimerPoint3?: string;

  masterCalc?: {
    title: string;
    subtitle: string;
    configTitle: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    saveBtn: string;
    vaultMsg: string;
    resultDosage: string;
    unitWeek: string;
    intensityLabel: string;
    safetyLabel: string;
    riskLabel: string;
    optimal: string;
    reduced: string;
    high: string;
    low: string;
    adviceTitle: string;
    logicAccuracy: string;
    unitSystem: string;
    metabolicSaturation: string;
    stabilityIndex: string;
    loadingVault: string;
  };
  // Macro Calculator Additional Labels
  calcPreparationStepsLabel?: string;
  calcExpertAdviceLabel?: string;
  calcMealAdvice?: string;
  calcOptimizedForStack?: string;
  // Master Calculator Additional Labels
  labTestsEn?: string;
  // ══════════════════════════════════════════════════════════════════════
  // Mission Control (Admin Dashboard) i18n
  // ══════════════════════════════════════════════════════════════════════
  missionControl?: {
    appName: string;
    tagline: string;
    collapse: string;
    searchPlaceholder: string;
    adminRole: string;
    clearance: string;
    sections: {
      overview: string;
      orders: string;
      catalog: string;
      marketing: string;
      customers: string;
      messages: string;
      logistics: string;
      settings: string;
      cms: string;
    };
    loading: string;
    // Overview
    overviewTitle: string;
    overviewSubtitle: string;
    usdRevenue: string;
    egpRevenue: string;
    pending: string;
    unreadMessages: string;
    salesCount: string;
    egyptVolume: string;
    failedCount: string;
    ordersCount: string;
    revenueChartTitle: string;
    salesByGateway: string;
    recentActivity: string;
    orderStatus: string;
    totalUsers: string;
    activeDelegates: string;
    noRecentActivity: string;
    activityOrder: string;
    activityMessage: string;
    activityUser: string;
    // Orders
    ordersTitle: string;
    allStatuses: string;
    orderCol: string;
    customerCol: string;
    tierCol: string;
    itemsCol: string;
    amountCol: string;
    statusCol: string;
    dateCol: string;
    actionsCol: string;
    manageBtn: string;
    closeBtn: string;
    noOrdersFound: string;
    customerInfo: string;
    orderInfo: string;
    updateStatus: string;
    trackingPlaceholder: string;
    transactionId: string;
    shippingProvider: string;
    // Customers
    customersTitle: string;
    accountsCount: string;
    customerProfile: string;
    totalSpent: string;
    purchasesCol: string;
    ordersCol: string;
    joinedCol: string;
    profileBtn: string;
    noCustomersFound: string;
    roleLabel: string;
    subLabel: string;
    premiumLabel: string;
    orderHistory: string;
    noOrdersForCustomer: string;
    activeBadge: string;
    freeBadge: string;
    // Messages
    messagesTitle: string;
    unreadCount: string;
    fromCol: string;
    typeCol: string;
    subjectCol: string;
    handled: string;
    unhandled: string;
    markHandled: string;
    markUnhandled: string;
    deleteBtn: string;
    replyByEmail: string;
    selectMessageHint: string;
    receivedAt: string;
    orderRef: string;
    noMessagesFound: string;
    // Logistics
    logisticsTitle: string;
    logisticsSubtitle: string;
    activeUnits: string;
    unassignedOrders: string;
    assignDelegate: string;
    allOrdersAssigned: string;
    noDelegates: string;
    activeRuns: string;
    unit: string;
    // Settings
    settingsTitle: string;
    settingsSubtitle: string;
    generalSection: string;
    storeName: string;
    baseCurrency: string;
    supportEmail: string;
    paymentGateways: string;
    disabledState: string;
    sandboxState: string;
    liveState: string;
    saveSettings: string;
    saveFailed: string;
    savedSuccess: string;
    updateFailed: string;
    orderUpdated: string;
    deletedSuccess: string;
    deleteFailed: string;
    assignmentFailed: string;
    assignmentSuccess: string;
    gatewayStripe: string;
    gatewayPaymob: string;
    gatewaySpaceRemit: string;
    // ── Pricing ──
    pricingSection: string;
    pricingSubtitle: string;
    pricingDigitalUsd: string;
    pricingDigitalEgp: string;
    pricingBundleUsd: string;
    pricingBundleEgp: string;
    pricingCoachingUsd: string;
    pricingCoachingEgp: string;
    pricingCoachingPlusUsd: string;
    pricingCoachingPlusEgp: string;
    pricingTolerance: string;
    pricingSave: string;
    // ── Products & Inventory ──
    catalogTitle: string;
    catalogSubtitle: string;
    addProductBtn: string;
    productCol: string;
    skuCol: string;
    categoryCol: string;
    priceCol: string;
    stockCol: string;
    outOfStock: string;
    lowStock: string;
    inStock: string;
    addProductTitle: string;
    editProductTitle: string;
    productName: string;
    productSlug: string;
    productDescription: string;
    basePrice: string;
    salePrice: string;
    taxRate: string;
    initialStock: string;
    lowStockThreshold: string;
    productCategory: string;
    productImageUrl: string;
    seoTitle: string;
    seoDescription: string;
    variantsLabel: string;
    variantName: string;
    variantSku: string;
    variantStock: string;
    addVariantBtn: string;
    removeBtn: string;
    saveProductBtn: string;
    cancelBtn: string;
    productSaveSuccess: string;
    productSaveFailed: string;
    productDeleteSuccess: string;
    productDeleteFailed: string;
    statusActive: string;
    statusInactive: string;
    statusDraft: string;
    noProductsFound: string;
    categoryName: string;
    categoriesLabel: string;
    addCategoryBtn: string;
    categorySaveSuccess: string;
    categorySaveFailed: string;
    noCategories: string;
    categoryDeleteFailed: string;
    startTyping: string;
    productImageCol: string;
    catalogFilterCategory: string;
    catalogFilterStatus: string;
    // ── Marketing ──
    marketingTitle: string;
    marketingSubtitle: string;
    couponsTitle: string;
    addCouponBtn: string;
    couponCode: string;
    discountType: string;
    discountValue: string;
    minOrderAmount: string;
    maxUses: string;
    maxPerUser: string;
    startsAt: string;
    endsAt: string;
    isActive: string;
    couponAddTitle: string;
    couponEditTitle: string;
    saveCouponBtn: string;
    couponSaveSuccess: string;
    couponSaveFailed: string;
    couponDeleteSuccess: string;
    couponDeleteFailed: string;
    discountTypePercentage: string;
    discountTypeFixed: string;
    discountTypeFreeShipping: string;
    noCouponsFound: string;
    rulesTitle: string;
    addRuleBtn: string;
    ruleName: string;
    ruleType: string;
    thresholdAmount: string;
    buyQuantity: string;
    getQuantity: string;
    discountPercent: string;
    ruleTypeThreshold: string;
    ruleTypeBuyXY: string;
    ruleSaveSuccess: string;
    ruleSaveFailed: string;
    ruleDeleteSuccess: string;
    ruleDeleteFailed: string;
    noRulesFound: string;
    bannersTitle: string;
    addBannerBtn: string;
    bannerTitle: string;
    bannerSubtitle: string;
    bannerImageUrl: string;
    bannerLinkUrl: string;
    bannerPosition: string;
    bannerSortOrder: string;
    bannerSaveSuccess: string;
    bannerSaveFailed: string;
    bannerDeleteSuccess: string;
    bannerDeleteFailed: string;
    noBannersFound: string;
    positionHome: string;
    positionPromo: string;
    positionCategory: string;
    // ── CRM ──
    phoneCol: string;
    segmentCol: string;
    segmentVip: string;
    segmentActive: string;
    segmentInactive: string;
    segmentNew: string;
    vipLabel: string;
    activeLabel: string;
    inactiveLabel: string;
    adminNotes: string;
    addNotePlaceholder: string;
    addNoteBtn: string;
    noteAdded: string;
    noteAddFailed: string;
    noteSaved: string;
    noteSaveFailed: string;
    noteDeleted: string;
    noteDeleteFailed: string;
    noNotes: string;
    editNote: string;
    deleteNote: string;
    saveChanges: string;
    yesLabel: string;
    noLabel: string;
    saveBtnGeneric: string;
    missingRequired: string;
    // CMS
    cmsTitle: string;
    cmsSubtitle: string;
    blogTab: string;
    pagesTab: string;
    faqTab: string;
    blogAddTitle: string;
    blogEditTitle: string;
    pageAddTitle: string;
    pageEditTitle: string;
    faqAddTitle: string;
    faqEditTitle: string;
    blogSlug: string;
    pageSlug: string;
    titleEn: string;
    titleAr: string;
    excerptEn: string;
    excerptAr: string;
    contentEn: string;
    contentAr: string;
    postCategoryEn: string;
    postCategoryAr: string;
    faqCategoryEn: string;
    faqCategoryAr: string;
    coverImageUrl: string;
    authorLabel: string;
    publishedAt: string;
    draftLabel: string;
    publishedLabel: string;
    questionEn: string;
    questionAr: string;
    answerEn: string;
    answerAr: string;
    sortOrderCol: string;
    activeCol: string;
    saveBlogBtn: string;
    savePageBtn: string;
    saveFaqBtn: string;
    cmsSaveSuccess: string;
    cmsSaveFailed: string;
    cmsDeleteSuccess: string;
    cmsDeleteFailed: string;
    noBlogPosts: string;
    noCmsPages: string;
    noFaqItems: string;
    langEn: string;
    langAr: string;
    scheduleData?: SchedulePhase[];
    scheduleHeaders?: ScheduleHeaders;
    eliteSchedulesSubtitle?: string;
    scheduleTableTitle?: string;
    scheduleTableDescription?: string;
  };
}

export interface SchedulePhase {
    id: string;
    phase: string;
    focus: string;
    protocol: string;
    status: string;
    intensity: string;
}

export interface ScheduleHeaders {
    phase: string;
    focus: string;
    protocol: string;
    status: string;
    intensity: string;
}

export interface TableRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface TeaserTableData {
  title: string;
  headers: string[];
  rows: TableRow[];
}





















