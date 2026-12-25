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

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/95 backdrop-blur-md"
            />

            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white dark:bg-background w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl relative z-10 flex flex-col border border-zinc-200 dark:border-gold-500/30 overflow-hidden"
            >
                {/* Header */}
                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-card">
                    <div className="flex items-center gap-4">
                        <AlertTriangle className="w-8 h-8 text-gold-500 shrink-0" />
                        <h2 className="text-xl md:text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">
                            {content.disclaimerTitleCombined || content.disclaimerTitle || "إخلاء مسؤولية هام"}
                        </h2>
                    </div>
                </div>

                {/* Content Area - 3 Cards Side by Side */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-white dark:bg-background scrollbar-thin scrollbar-thumb-gold-500 scrollbar-track-zinc-200 dark:scrollbar-track-zinc-800">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Card 1: Legal Disclaimer */}
                        <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 flex flex-col gap-4 shadow-xl">
                            <h4 className="text-gold-500 font-black uppercase text-sm tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-3">
                                <AlertTriangle className="w-5 h-5 shrink-0" /> 
                                <span>{content.disclaimerStep1Title || "إخلاء مسؤولية قانوني"}</span>
                            </h4>
                            <div className="text-zinc-300 text-xs md:text-sm leading-relaxed flex-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                                <StyledBrandName text={content.disclaimerContent || ""} />
                            </div>
                        </div>

                        {/* Card 2: Age Verification (18+) */}
                        <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 flex flex-col gap-4 shadow-xl">
                            <h4 className="text-red-500 font-black uppercase text-sm tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-3">
                                <ShieldAlert className="w-5 h-5 shrink-0" /> 
                                <span>{content.disclaimerStep2Title || "التحقق من العمر (18+)"}</span>
                            </h4>
                            <div className="text-zinc-300 text-sm leading-relaxed flex-1 flex flex-col items-center justify-center text-center space-y-4 py-4">
                                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20">
                                    <span className="text-red-500 font-black text-2xl">18+</span>
                                </div>
                                <p className="font-bold text-white text-base">{content.ageVerificationRequired}</p>
                                <p className="text-zinc-400 text-xs md:text-sm">{content.ageVerificationDesc}</p>
                            </div>
                        </div>

                        {/* Card 3: Medical Disclaimer */}
                        <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 flex flex-col gap-4 shadow-xl">
                            <h4 className="text-gold-500 font-black uppercase text-sm tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-3">
                                <ShieldCheck className="w-5 h-5 shrink-0" /> 
                                <span>{content.disclaimerStep3Title || "إخلاء مسؤولية طبي"}</span>
                            </h4>
                            <div className="text-zinc-300 text-xs md:text-sm leading-relaxed flex-1 space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                                <p className="font-semibold text-zinc-200">{content.medicalDisclaimerPoint1}</p>
                                <p className="font-semibold text-zinc-200">{content.medicalDisclaimerPoint2}</p>
                                <p className="font-semibold text-zinc-200">{content.medicalDisclaimerPoint3}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions with Single Agree Button */}
                <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-card flex flex-col items-center space-y-3">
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
