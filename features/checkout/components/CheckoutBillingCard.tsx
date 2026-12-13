'use client';

import { Input } from '../../../shared/ui/input';
import { Label } from '../../../shared/ui/label';
import { Checkbox } from '../../../shared/ui/checkbox';
import { ContentStrings } from '@/shared/types/types';
import { cn } from '../../../shared/lib/utils';
import { EGYPT_FIXED_SHIPPING_EGP, WORLD_COUNTRIES, EGYPT_GOVERNORATES } from '../../../shared/lib/locationData';
import { PhoneInput } from '../../../shared/ui/PhoneInput';
import type { CheckoutController, NewPricingTier } from '../checkoutFormTypes';

interface CheckoutBillingCardProps {
    content: ContentStrings;
    isAr: boolean;
    isImperial: boolean;
    isEg: boolean;
    selectedTier: NewPricingTier;
    formatPrice: (amount: number) => string;
    checkout: CheckoutController;
}

const fieldClass = (hasError?: boolean) =>
    cn(
        'w-full h-11 rounded-xl border bg-[#0E0E10] px-3 text-[#EDEBE6] placeholder:text-[#7C7A75]',
        hasError ? 'border-[#C97A6D]' : 'border-[#333338]'
    );

const errorClass = 'mt-1 text-[#C97A6D]';

export function CheckoutBillingCard({
    content,
    isAr,
    isImperial,
    isEg,
    selectedTier,
    formatPrice,
    checkout,
}: CheckoutBillingCardProps) {
    const {
        register,
        watch,
        setValue,
        formState: { errors },
    } = checkout.form;
    const { shippingProviders, isLoadingShipping } = checkout;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="ck-section-title">{content.billingDetails || (isAr ? 'بيانات الفاتورة' : 'Billing details')}</h2>
                <p className="ck-muted mt-1">
                    {isAr ? 'بيانات التواصل والتوصيل، وتُستخدم في الفاتورة فقط.' : 'Contact and delivery details, used only for this invoice.'}
                </p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="fullName" className="ck-muted">{content.fullName || (isAr ? 'الاسم الكامل' : 'Full name')}</Label>
                <Input
                    id="fullName"
                    {...register('fullName')}
                    aria-invalid={!!errors.fullName}
                    className={fieldClass(!!errors.fullName)}
                    placeholder={content.checkout.placeholders.fullName}
                />
                {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="email" className="ck-muted">{content.emailAddress || (isAr ? 'البريد الإلكتروني' : 'Email address')}</Label>
                <Input
                    id="email"
                    {...register('email')}
                    type="email"
                    aria-invalid={!!errors.email}
                    className={fieldClass(!!errors.email)}
                    placeholder={content.checkout.placeholders.email}
                />
                {errors.email && <p className={errorClass}>{errors.email.message}</p>}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="ck-muted">{isAr ? 'رقم الموبايل الأساسي' : 'Primary phone'}</Label>
                    <PhoneInput
                        value={watch('phoneNumber')}
                        onChange={(v) => setValue('phoneNumber', v, { shouldValidate: true })}
                        countryCode={watch('countryCode')}
                        onCountryChange={(code) => setValue('countryCode', code, { shouldValidate: true })}
                        locale={isAr ? 'ar' : 'en'}
                        error={!!errors.phoneNumber}
                        placeholder="01012345678"
                    />
                    {errors.phoneNumber && <p className={errorClass}>{errors.phoneNumber.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label className="ck-muted">{isAr ? 'رقم موبايل إضافي' : 'Backup phone'}</Label>
                    <PhoneInput
                        value={watch('secondaryPhoneNumber')}
                        onChange={(v) => setValue('secondaryPhoneNumber', v, { shouldValidate: true })}
                        countryCode={watch('secondaryCountryCode')}
                        onCountryChange={(code) => setValue('secondaryCountryCode', code, { shouldValidate: true })}
                        locale={isAr ? 'ar' : 'en'}
                        error={!!errors.secondaryPhoneNumber}
                        placeholder="01187654321"
                    />
                    {errors.secondaryPhoneNumber && <p className={errorClass}>{errors.secondaryPhoneNumber.message}</p>}
                </div>
            </div>

            {selectedTier.requiresShipping && (
                <div className="space-y-6 border-t border-[#26262A] pt-6">
                    <h3 className="ck-section-title">{isAr ? 'الشحن والتوصيل' : 'Shipping & delivery'}</h3>

                    <div className="space-y-2">
                        <Label htmlFor="country" className="ck-muted">{isAr ? 'الدولة' : 'Country'}</Label>
                        <select id="country" {...register('country')} className={fieldClass(!!errors.country)}>
                            {WORLD_COUNTRIES.map((country) => (
                                <option key={country.code} value={country.code} className="bg-[#111113] text-[#EDEBE6]">
                                    {isAr ? country.nameAr : country.nameEn}
                                </option>
                            ))}
                        </select>
                        {errors.country && <p className={errorClass}>{errors.country.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="address" className="ck-muted">
                            {isAr ? 'العنوان بالتفصيل' : 'Street address'}
                        </Label>
                        <Input
                            id="address"
                            {...register('address')}
                            aria-invalid={!!errors.address}
                            className={fieldClass(!!errors.address)}
                            placeholder={content.checkout.placeholders.address}
                        />
                        {errors.address && <p className={errorClass}>{errors.address.message}</p>}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="city" className="ck-muted">
                                {isEg ? (isAr ? 'المحافظة' : 'Governorate') : (isAr ? 'المدينة' : 'City')}
                            </Label>
                            {isEg ? (
                                <select id="city" {...register('city')} className={fieldClass(!!errors.city)}>
                                    <option value="" disabled className="bg-[#111113] text-[#7C7A75]">
                                        {isAr ? 'اختر المحافظة' : 'Select governorate'}
                                    </option>
                                    {EGYPT_GOVERNORATES.map((gov) => (
                                        <option key={gov.id} value={gov.nameAr} className="bg-[#111113] text-[#EDEBE6]">
                                            {isAr ? gov.nameAr : gov.nameEn}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <Input
                                    id="city"
                                    {...register('city')}
                                    aria-invalid={!!errors.city}
                                    className={fieldClass(!!errors.city)}
                                    placeholder={isAr ? 'المدينة أو الولاية' : 'City / State / Region'}
                                />
                            )}
                            {errors.city && <p className={errorClass}>{errors.city.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="zipCode" className="ck-muted">
                                {isAr ? 'الرمز البريدي' : 'ZIP / Postal code'}
                                <span className="ms-1 text-[#7C7A75]">{isEg ? (isAr ? '(اختياري)' : '(optional)') : (isAr ? '(إجباري)' : '(required)')}</span>
                            </Label>
                            <Input
                                id="zipCode"
                                {...register('zipCode')}
                                aria-invalid={!!errors.zipCode}
                                className={fieldClass(!!errors.zipCode)}
                                placeholder={isEg ? (isAr ? 'اختياري' : 'Optional') : '10001'}
                            />
                            {errors.zipCode && <p className={errorClass}>{errors.zipCode.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="ck-muted">
                            {isAr ? 'شركة الشحن' : 'Shipping provider'}
                            <span className="ms-1 text-[#7C7A75]">
                                {isEg ? (isAr ? '(توصيل محلي ثابت)' : '(flat local rate)') : (isAr ? '(شحن دولي)' : '(international)')}
                            </span>
                        </Label>

                        {isLoadingShipping ? (
                            <p className="ck-muted py-3">{isAr ? 'جارٍ حساب الشحن…' : 'Calculating shipping…'}</p>
                        ) : (
                            <div className="space-y-2">
                                {shippingProviders.map((provider) => (
                                    <label
                                        key={provider.id}
                                        className={cn(
                                            'flex items-center justify-between p-4 rounded-xl border cursor-pointer',
                                            watch('shippingProvider') === provider.id
                                                ? 'border-[#C4A76A] bg-[#1A1710]'
                                                : 'border-[#26262A] bg-[#0E0E10]'
                                        )}
                                    >
                                        <span className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                value={provider.id}
                                                {...register('shippingProvider')}
                                                className="w-4 h-4"
                                            />
                                            <span>
                                                <span className="block text-[#EDEBE6]">{provider.name}</span>
                                                <span className="block ck-muted">
                                                    {provider.estimatedDays} {isAr ? 'أيام للتوصيل' : 'days delivery'}
                                                </span>
                                            </span>
                                        </span>
                                        <span className="text-[#EDEBE6] whitespace-nowrap">
                                            {isEg ? `${EGYPT_FIXED_SHIPPING_EGP} ج.م.` : formatPrice(provider.price)}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        )}
                        {errors.shippingProvider && <p className={errorClass}>{errors.shippingProvider.message}</p>}
                    </div>
                </div>
            )}

            {selectedTier.requiresBodyStats && (
                <div className="space-y-4 border-t border-[#26262A] pt-6">
                    <h3 className="ck-section-title">{isAr ? 'بيانات المتابعة' : 'Coaching details'}</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="weight" className="ck-muted">
                                {isAr ? `الوزن (${isImperial ? 'رطل' : 'كجم'})` : `Weight (${isImperial ? 'lbs' : 'kg'})`}
                            </Label>
                            <input id="weight" {...register('weight')} className={fieldClass()} placeholder={isImperial ? '180' : '85'} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="height" className="ck-muted">
                                {isAr ? `الطول (${isImperial ? 'بوصة' : 'سم'})` : `Height (${isImperial ? 'in' : 'cm'})`}
                            </Label>
                            <input id="height" {...register('height')} className={fieldClass()} placeholder={isImperial ? '70' : '180'} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="age" className="ck-muted">{isAr ? 'العمر' : 'Age'}</Label>
                            <input id="age" {...register('age')} className={fieldClass()} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="goal" className="ck-muted">{isAr ? 'الهدف الأساسي' : 'Primary goal'}</Label>
                            <select id="goal" {...register('goal')} className={fieldClass()}>
                                <option value="bulking">{isAr ? 'ضخامة' : 'Bulking'}</option>
                                <option value="cutting">{isAr ? 'تنشيف' : 'Cutting'}</option>
                                <option value="strength">{isAr ? 'قوة' : 'Strength'}</option>
                            </select>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center gap-3">
                <Checkbox
                    id="createAccount"
                    checked={watch('createAccount')}
                    onCheckedChange={(checked) => setValue('createAccount', checked as boolean)}
                />
                <label htmlFor="createAccount" className="ck-muted cursor-pointer">
                    {isAr ? 'إنشاء حساب لمتابعة الطلبات' : 'Create an account to track orders'}
                </label>
            </div>
        </div>
    );
}
