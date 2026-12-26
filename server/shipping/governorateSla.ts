/**
 * Table-driven delivery SLA estimator per Egyptian governorate (Element #3).
 * Never returns the generic "2–4 أيام" string without governorate lookup.
 */

export interface GovernorateSla {
    id: string;
    nameAr: string;
    nameEn: string;
    minBusinessDays: number;
    maxBusinessDays: number;
    zone: 'greater_cairo' | 'alex_canal_delta' | 'upper_egypt' | 'remote_border';
}

export const GOVERNORATE_SLA_TABLE: Readonly<GovernorateSla[]> = [
    { id: 'cairo', nameAr: 'القاهرة', nameEn: 'Cairo', minBusinessDays: 1, maxBusinessDays: 2, zone: 'greater_cairo' },
    { id: 'giza', nameAr: 'الجيزة', nameEn: 'Giza', minBusinessDays: 1, maxBusinessDays: 2, zone: 'greater_cairo' },
    { id: 'qalyubia', nameAr: 'القليوبية', nameEn: 'Qalyubia', minBusinessDays: 1, maxBusinessDays: 2, zone: 'greater_cairo' },
    { id: 'alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'dakahlia', nameAr: 'الدقهلية', nameEn: 'Dakahlia', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'gharbia', nameAr: 'الغربية', nameEn: 'Gharbia', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'sharqia', nameAr: 'الشرقية', nameEn: 'Sharqia', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'monufia', nameAr: 'المنوفية', nameEn: 'Monufia', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'beheira', nameAr: 'البحيرة', nameEn: 'Beheira', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'kafr_el_sheikh', nameAr: 'كفر الشيخ', nameEn: 'Kafr El Sheikh', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'damietta', nameAr: 'دمياط', nameEn: 'Damietta', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'port_said', nameAr: 'بورسعيد', nameEn: 'Port Said', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'ismailia', nameAr: 'الإسماعيلية', nameEn: 'Ismailia', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'suez', nameAr: 'السويس', nameEn: 'Suez', minBusinessDays: 2, maxBusinessDays: 3, zone: 'alex_canal_delta' },
    { id: 'fayoum', nameAr: 'الفيوم', nameEn: 'Fayoum', minBusinessDays: 3, maxBusinessDays: 4, zone: 'upper_egypt' },
    { id: 'beni_suef', nameAr: 'بني سويف', nameEn: 'Beni Suef', minBusinessDays: 3, maxBusinessDays: 4, zone: 'upper_egypt' },
    { id: 'minya', nameAr: 'المنيا', nameEn: 'Minya', minBusinessDays: 3, maxBusinessDays: 5, zone: 'upper_egypt' },
    { id: 'assiut', nameAr: 'أسيوط', nameEn: 'Assiut', minBusinessDays: 3, maxBusinessDays: 5, zone: 'upper_egypt' },
    { id: 'sohag', nameAr: 'سوهاج', nameEn: 'Sohag', minBusinessDays: 4, maxBusinessDays: 5, zone: 'upper_egypt' },
    { id: 'qena', nameAr: 'قنا', nameEn: 'Qena', minBusinessDays: 4, maxBusinessDays: 6, zone: 'upper_egypt' },
    { id: 'luxor', nameAr: 'الأقصر', nameEn: 'Luxor', minBusinessDays: 4, maxBusinessDays: 6, zone: 'upper_egypt' },
    { id: 'aswan', nameAr: 'أسوان', nameEn: 'Aswan', minBusinessDays: 5, maxBusinessDays: 7, zone: 'upper_egypt' },
    { id: 'red_sea', nameAr: 'البحر الأحمر', nameEn: 'Red Sea', minBusinessDays: 4, maxBusinessDays: 7, zone: 'remote_border' },
    { id: 'south_sinai', nameAr: 'جنوب سيناء', nameEn: 'South Sinai', minBusinessDays: 4, maxBusinessDays: 7, zone: 'remote_border' },
    { id: 'north_sinai', nameAr: 'شمال سيناء', nameEn: 'North Sinai', minBusinessDays: 5, maxBusinessDays: 8, zone: 'remote_border' },
    { id: 'matrouh', nameAr: 'مطروح', nameEn: 'Matrouh', minBusinessDays: 4, maxBusinessDays: 7, zone: 'remote_border' },
    { id: 'new_valley', nameAr: 'الوادي الجديد', nameEn: 'New Valley', minBusinessDays: 5, maxBusinessDays: 8, zone: 'remote_border' },
];

export function getGovernorateDeliveryEstimate(governorateInput?: string | null): {
    found: boolean;
    sla: GovernorateSla | null;
    labelAr: string;
    labelEn: string;
} {
    const q = (governorateInput || '').trim().toLowerCase();
    if (!q) {
        return {
            found: false,
            sla: null,
            labelAr: 'اختر المحافظة لحساب مدة التوصيل الفعلية.',
            labelEn: 'Select your governorate to see the delivery estimate.',
        };
    }

    const match = GOVERNORATE_SLA_TABLE.find(
        (g) => g.id === q || g.nameAr === (governorateInput || '').trim() || g.nameEn.toLowerCase() === q
    );

    if (!match) {
        return {
            found: false,
            sla: null,
            labelAr: 'تُحسب مدة التوصيل بعد تأكيد المحافظة.',
            labelEn: 'Delivery estimate is confirmed after selecting a governorate.',
        };
    }

    return {
        found: true,
        sla: match,
        labelAr: `التوصيل المتوقع إلى ${match.nameAr}: من ${match.minBusinessDays} إلى ${match.maxBusinessDays} أيام عمل`,
        labelEn: `Estimated delivery to ${match.nameEn}: ${match.minBusinessDays}–${match.maxBusinessDays} business days`,
    };
}
