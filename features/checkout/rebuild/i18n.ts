/**
 * Arabic base copy + English translation placeholders ONLY.
 * Do NOT activate an /en route until the owner confirms it is in scope (§9C).
 */
export const CHECKOUT_COPY = {
    ar: {
        pageTitle: 'إتمام الطلب والفاتورة',
        samePageInvoiceLine: 'الصفحة اللي بتشتري منها هي نفسها اللي بتعمل الفاتورة',
        whatYouGet: 'ماذا تحصل عليه',
        steps: {
            select: '١ اختر منتجاتك',
            details: '٢ بياناتك',
            pay: '٣ ادفع',
        },
        region: {
            eg: 'داخل مصر (ج.م)',
            global: 'خارج مصر (USD)',
        },
        session: {
            notice: 'الجلسة صالحة 30 دقيقة',
            warning5Min: 'تنبيه: يتبقى 5 دقائق على انتهاء صلاحية جلسة الدفع الحالية. يمكنك حفظ سلتك للرجوع إليها في أي وقت.',
            expiredTitle: 'انتهت صلاحية جلسة الدفع',
            expiredBody: 'لم يُخصم أي مبلغ. يمكنك استعادة سلتك فوراً وفتح جلسة جديدة.',
            restoreBtn: 'استعادة السلة وفتح جلسة جديدة',
            saveCartBtn: 'حفظ رابط السلة',
            savedCartNotice: 'تم إنشاء رابط مؤقت لحفظ السلة (24 ساعة) مع تثبيت لقطة السعر.',
        },
        trust: {
            ssl: 'SSL 256-bit',
            noCard: 'لا نخزّن بيانات البطاقة',
            kashier: 'Kashier',
            instapay: 'InstaPay',
        },
        guarantees: {
            title: 'الضمانات وسياسة الاسترجاع',
            support: 'رد الدعم الفني خلال 24 ساعة (ثابت لكل الطلبات).',
            physical: 'المنتجات الورقية المؤهلة: استرجاع خلال 14 يوماً بشرط سلامتها.',
            digital: 'المنتج الرقمي (PDF): غير قابل للاسترداد بعد التسليم.',
            services: 'الخدمات والاستشارات: غير قابلة للاسترداد بعد البدء.',
            consentLabel: 'أقرّ وأوافق على بدء التسليم الرقمي الفوري وأعلم أن الملف الرقمي غير قابل للاسترداد بعد التسليم.',
            consentRequired: 'يجب الموافقة على إقرار التسليم الرقمي للمتابعة.',
        },
        invoice: {
            pdfBtn: 'نسخة PDF من الفاتورة',
            shareBtn: 'إنشاء رابط ملخص الفاتورة',
            includedNote: 'يشمل قيمة المنتجات المختارة والشحن المحلي (مرة واحدة للفاتورة إن وُجد منتج ورقي).',
            excludedNote: 'لا يشمل أي رسوم بنكية أو جمارك دولية قد تفرضها دولة المستلم.',
            taxInclusiveLabel: 'شامل الضريبة',
            taxExclusiveLabel: '+ الضريبة',
            taxUnconfigured: 'الضرائب غير مهيأة لهذا الطلب',
        },
        confirmation: {
            sentEmail: 'بعتنالك إيميل',
            orderNumber: 'رقم الطلب',
            instapayHeading: 'إرفاق مرجع تحويل إنستاباي',
            instapayPlaceholder: 'مثال: IP-20261226-9912',
            instapaySubmit: 'إرسال المرجع للمراجعة',
        },
        form: {
            errorSummaryTitle: 'يرجى مراجعة الحقول التالية قبل المتابعة:',
            fullName: 'الاسم الكامل',
            email: 'البريد الإلكتروني',
            phone: 'رقم الهاتف',
            governorate: 'المحافظة',
            country: 'الدولة',
            address: 'العنوان بالتفصيل',
            payCta: 'تثبيت الفاتورة والمتابعة للدفع',
            guestNotice: 'يمكنك إتمام الطلب كضيف دون الحاجة لإنشاء حساب.',
        },
    },
    en_placeholders: {
        pageTitle: 'checkout.pageTitle',
        samePageInvoiceLine: 'checkout.samePageInvoiceLine',
        whatYouGet: 'checkout.whatYouGet',
        steps: {
            select: 'checkout.steps.select',
            details: 'checkout.steps.details',
            pay: 'checkout.steps.pay',
        },
        sessionNotice: 'checkout.session.notice',
        taxUnconfigured: 'checkout.invoice.taxUnconfigured',
        pdfBtn: 'checkout.invoice.pdfBtn',
        sentEmail: 'checkout.confirmation.sentEmail',
    },
} as const;
