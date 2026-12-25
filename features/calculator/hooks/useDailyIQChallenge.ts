'use client';

import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ContentStrings } from '@/shared/types/types';
import { iqQuestionIndex, todayIqCode } from '@/shared/lib/iqCode';

interface UseDailyIQChallengeOptions {
    content: ContentStrings;
    onWin: () => void;
}

export const useDailyIQChallenge = ({ content, onWin }: UseDailyIQChallengeOptions) => {
    const [answered, setAnswered] = useState(false);
    const [correct, setCorrect] = useState(false);

    // A new question each business day (the page copy promises "every 24h").
    // The previous version always rendered questions[0], so the challenge was
    // the same question forever.
    const questions = content.dailyIQ.questions;
    const question = useMemo(
        () => questions[iqQuestionIndex(questions.length)],
        [questions]
    );

    // The reward is the code the pricing engine actually honours today.
    const reward = useMemo(() => todayIqCode(), []);

    const handleOption = useCallback((idx: number) => {
        setAnswered(true);
        if (idx === question.correctIndex) {
            setCorrect(true);
            toast.success(content.dailyIQ.toastCorrect);
            onWin();
        }
    }, [question.correctIndex, content.dailyIQ.toastCorrect, onWin]);

    const reset = useCallback(() => {
        setAnswered(false);
        setCorrect(false);
    }, []);

    const copyToClipboard = useCallback((text: string) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
        }
        toast.success(content.dailyIQ.copySuccess);
    }, [content.dailyIQ.copySuccess]);

    return {
        answered,
        correct,
        question,
        reward,
        handleOption,
        reset,
        copyToClipboard
    };
};
