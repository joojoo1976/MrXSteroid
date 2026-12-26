import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { ContentStrings } from '@/shared/types/types';
import { getCookie, setCookie } from '../../shared/lib/logic';
import { StyledBrandName } from '../../shared/ui/StyledBrandName';
import { usePreferences } from '../../context/PreferencesContext';

const BlockingDisclaimerModal: React.FC<{ content: ContentStrings }> = ({ content }) => {
    const { isRTL } = usePreferences();
    const [mounted, setMounted] = useState(false);
    const [show, setShow] = useState(false);

    useEffect(() => {
        setMounted(true);
        const agreed = getCookie('disclaimer-agreed');
        if (!agreed) {
            setShow(true);
        }
    }, []);

    useEffect(() => {
        if (show) { document.body.style.overflow = 'hidden'; }
        else { document.body.style.overflow = 'auto'; }
        return () => { document.body.style.overflow = 'auto'; };
    }, [show]);

    const handleAgree = () => {
        setCookie('disclaimer-agreed', 'true', 365);
        setShow(false);
        document.body.style.overflow = 'auto';
    };

    if (!mounted || !show) return null;

    const medicalPoints = [
        content.medicalDisclaimerPoint1,
        content.medicalDisclaimerPoint2,
        content.medicalDisclaimerPoint3,
    ].filter((point): point is string => Boolean(point && point.trim()));

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            dir={isRTL ? 'rtl' : 'ltr'}
        >
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/95 backdrop-blur-md"
            />

            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white dark:bg-background w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl relative z-10 flex flex-col border border-zinc-200 dark:border-gold-500/30 overflow-hidden"
            >
                {/* Header */}
                <div className="p-5 md:p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-card shrink-0">
                    <div className="flex items-center gap-3 md:gap-4">
                        <AlertTriangle className="w-7 h-7 md:w-8 md:h-8 text-gold-500 shrink-0" />
                        <h2 className="text-lg md:text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">
                            {content.disclaimerTitleCombined || content.disclaimerTitle || "إخلاء مسؤولية هام"}
                        </h2>
                    </div>
                </div>

                {/* Content Area - 3 Cards Stacked Vertically */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-white dark:bg-background scrollbar-thin scrollbar-thumb-gold-500 scrollbar-track-zinc-200 dark:scrollbar-track-zinc-800">
                    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
                        {/* Card 1: Legal Disclaimer */}
                        <section className="bg-zinc-900/60 p-5 md:p-7 rounded-2xl border border-zinc-800 flex flex-col gap-4 shadow-xl">
                            <h3 className="text-gold-500 font-black uppercase text-sm md:text-base tracking-wide flex items-center gap-2 border-b border-zinc-800 pb-3">
                                <AlertTriangle className="w-5 h-5 shrink-0" />
                                <span>{content.disclaimerStep1Title || "إخلاء مسؤولية قانوني"}</span>
                            </h3>
                            <div className="prose dark:prose-invert max-w-none text-zinc-300 text-sm md:text-base leading-relaxed whitespace-pre-wrap text-start">
                                <StyledBrandName text={content.disclaimerContent || ""} />
                            </div>
                        </section>

                        {/* Card 2: Age Verification (18+) */}
                        <section className="bg-zinc-900/60 p-5 md:p-7 rounded-2xl border border-zinc-800 flex flex-col gap-4 shadow-xl">
                            <h3 className="text-red-500 font-black uppercase text-sm md:text-base tracking-wide flex items-center gap-2 border-b border-zinc-800 pb-3">
                                <ShieldAlert className="w-5 h-5 shrink-0 animate-pulse" />
                                <span>{content.disclaimerStep2Title || "التحقق من العمر (18+)"}</span>
                            </h3>
                            <div className="text-zinc-300 text-sm md:text-base leading-relaxed flex flex-col items-center justify-center text-center space-y-4 py-4">
                                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center border-2 border-red-500/20 shadow-[0_0_24px_rgba(239,68,68,0.2)]">
                                    <span className="text-red-500 font-black text-2xl">18+</span>
                                </div>
                                <p className="font-black text-white text-xl md:text-2xl">{content.ageVerificationRequired}</p>
                                <p className="text-zinc-300 text-sm md:text-base max-w-xl">{content.ageVerificationDesc}</p>
                            </div>
                        </section>

                        {/* Card 3: Medical Disclaimer */}
                        <section className="bg-zinc-900/60 p-5 md:p-7 rounded-2xl border border-zinc-800 flex flex-col gap-4 shadow-xl">
                            <h3 className="text-gold-500 font-black uppercase text-sm md:text-base tracking-wide flex items-center gap-2 border-b border-zinc-800 pb-3">
                                <ShieldCheck className="w-5 h-5 shrink-0" />
                                <span>{content.disclaimerStep3Title || "إخلاء مسؤولية طبي"}</span>
                            </h3>
                            <div className="space-y-5 text-start">
                                {medicalPoints.map((point, index) => {
                                    const colonIndex = point.indexOf(':');
                                    const heading = colonIndex > -1 ? point.slice(0, colonIndex).trim() : null;
                                    const body = colonIndex > -1 ? point.slice(colonIndex + 1).trim() : point;

                                    return (
                                        <div key={index} className="space-y-1.5">
                                            {heading && (
                                                <h4 className="text-white font-black text-sm md:text-base">
                                                    {heading}
                                                </h4>
                                            )}
                                            <p className="text-zinc-300 text-sm md:text-base leading-relaxed">
                                                {body}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </div>
                </div>

                {/* Footer Actions with Single Agree Button */}
                <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-card flex flex-col items-center space-y-3 shrink-0">
                    <p className="text-xs text-zinc-400 text-center max-w-xl">
                        {content.disclaimerAcknowledgement}
                    </p>
                    <div className="w-full max-w-xl">
                        <button
                            onClick={handleAgree}
                            className="w-full py-4 bg-gold-500 hover:bg-gold-400 text-black font-black text-lg rounded-xl shadow-lg shadow-gold-500/20 active:scale-95 flex items-center justify-center gap-2 transition-all animate-shimmer bg-[linear-gradient(110deg,#eab308,45%,#fde047,55%,#eab308)] bg-[length:200%_100%]"
                        >
                            <ShieldCheck className="w-6 h-6 shrink-0" />
                            <span className="whitespace-nowrap">{content.agreeButton}</span>
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default BlockingDisclaimerModal;
