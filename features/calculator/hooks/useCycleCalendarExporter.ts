'use client';

import { useState, useCallback, useMemo } from 'react';
import { ContentStrings } from '@/shared/types/types';

export interface Compound {
    id: string;
    name: string;
    freq: string;
    duration: string;
    halfLife: number;
}

interface ICSEvent {
    start: string;
    end: string;
    summary: string;
    description: string;
}

interface UseCycleCalendarExporterOptions {
    content: ContentStrings;
    unitSystem: 'metric' | 'imperial';
}

/** Local calendar date as `YYYY-MM-DD` (avoids the UTC shift of toISOString). */
const toISOLocal = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Local calendar date as `YYYYMMDD` for the ICS format. */
const toICSDate = (d: Date): string =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

export const useCycleCalendarExporter = ({ content, unitSystem }: UseCycleCalendarExporterOptions) => {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [startDate, setStartDate] = useState(() => toISOLocal(new Date()));
    const [stealthMode, setStealthMode] = useState(false);
    const [autoRotate, setAutoRotate] = useState(true);
    const [autoPCT, setAutoPCT] = useState(true);

    // Initialize compounds without dose field
    const initialCompounds = useMemo(() => ([
        { id: '1', name: 'Testosterone Enanthate', freq: 'twiceWeekly', duration: '12', halfLife: 4.5 }
    ]), []);

    const [compounds, setCompounds] = useState<Compound[]>(initialCompounds);

    const handleVerify = useCallback(() => {
        setTimeout(() => setIsUnlocked(true), 1000);
    }, []);

    const addCompound = useCallback(() => {
        setCompounds(prev => [...prev, {
            id: Math.random().toString(),
            name: 'Deca Durabolin',
            freq: 'weekly',
            duration: '10',
            halfLife: 6
        }]);
    }, []);

    const removeCompound = useCallback((id: string) => {
        setCompounds(prev => prev.filter(c => c.id !== id));
    }, []);

    const updateCompound = useCallback((id: string, field: string, value: string | number) => {
        setCompounds(prev => prev.map(c => {
            if (c.id !== id) return c;
            return { ...c, [field]: value };
        }));
    }, []);

    const loadPreset = useCallback((type: 'beginnerBulk' | 'cutting' | 'trt') => {
        if (type === 'beginnerBulk') {
            setCompounds([
                { id: '1', name: 'Testosterone Enanthate', freq: 'twiceWeekly', duration: '12', halfLife: 4.5 },
                { id: '2', name: 'Dianabol', freq: 'daily', duration: '4', halfLife: 0.2 }
            ]);
        } else if (type === 'cutting') {
            setCompounds([
                { id: '1', name: 'Testosterone Propionate', freq: 'eod', duration: '8', halfLife: 0.8 },
                { id: '2', name: 'Trenbolone Acetate', freq: 'eod', duration: '8', halfLife: 1 },
                { id: '3', name: 'Winstrol', freq: 'daily', duration: '6', halfLife: 0.4 }
            ]);
        } else {
            setCompounds([
                { id: '1', name: 'Testosterone Cypionate', freq: 'weekly', duration: '20', halfLife: 5 }
            ]);
        }
    }, []);

    // Categorical educational labels for compounds (formerly numeric estimates)
    const getClearanceCategory = (halfLife: number): { label: string; description: string } => {
        const days = halfLife;
        if (days < 1) {
            return {
                label: content.cycleArchitect.clearanceCategories?.short as string || 'Short-Acting',
                description: content.cycleArchitect.clearanceCategories?.shortDesc as string || 'Clears within 24-48 hours'
            };
        } else if (days < 3) {
            return {
                label: content.cycleArchitect.clearanceCategories?.medium as string || 'Medium-Acting',
                description: content.cycleArchitect.clearanceCategories?.mediumDesc as string || 'Clears within 3-7 days'
            };
        } else if (days < 7) {
            return {
                label: content.cycleArchitect.clearanceCategories?.long as string || 'Long-Acting',
                description: content.cycleArchitect.clearanceCategories?.longDesc as string || 'Clears within 1-2 weeks'
            };
        } else {
            return {
                label: content.cycleArchitect.clearanceCategories?.extended as string || 'Extended-Acting',
                description: content.cycleArchitect.clearanceCategories?.extendedDesc as string || 'Clears within 2-4 weeks'
            };
        }
    };

    const generateICS = useCallback(() => {
        const events: ICSEvent[] = [];
        const start = new Date(startDate);
        // Guard against a cleared/invalid date input — `new Date("")` is an
        // Invalid Date whose toISOString() throws RangeError.
        if (!startDate || isNaN(start.getTime())) return;
        let maxCycleEndDate = new Date(start);
        let maxHalfLife = 0;

        const rotationSites = content.cycleArchitect.rotationSites;
        let rotationIndex = 0;
        const stealthAliases = content.cycleArchitect.stealthAliases;

        compounds.forEach(comp => {
            const durationWeeks = parseInt(comp.duration) || 1;
            const freqType = comp.freq;
            let daysInterval = 7;
            if (freqType === 'daily') daysInterval = 1;
            if (freqType === 'eod') daysInterval = 2;
            if (freqType === 'twiceWeekly') daysInterval = 3.5;

            const totalDays = durationWeeks * 7;
            const endDate = new Date(start);
            endDate.setDate(start.getDate() + totalDays);
            if (endDate > maxCycleEndDate) maxCycleEndDate = endDate;
            if (comp.halfLife > maxHalfLife) maxHalfLife = comp.halfLife;

            const currentDate = new Date(start);
            let count = 0;

            // Get categorical clearance info
            const clearanceInfo = getClearanceCategory(comp.halfLife);

            while (currentDate < endDate) {
                if (freqType === 'twiceWeekly') {
                    const jump = count % 2 === 0 ? 3 : 4;
                    currentDate.setDate(currentDate.getDate() + jump);
                } else {
                    currentDate.setDate(currentDate.getDate() + daysInterval);
                }

                if (currentDate >= endDate) break;

                const dateString = toICSDate(currentDate);

                let summary = comp.name;
                if (stealthMode) {
                    summary = stealthAliases[Math.floor(Math.random() * stealthAliases.length)];
                }

                // Categorical educational format instead of numeric dosage
                let description = `${content.cycleArchitect.form.compoundLabel}: ${comp.name}. `;
                description += `${content.cycleArchitect.clearanceInfoLabel}: ${clearanceInfo.label} (${clearanceInfo.description}).`;

                if (autoRotate && comp.halfLife > 1) {
                    description += ` ${content.cycleArchitect.injectionSiteLabel}: ${rotationSites[rotationIndex % rotationSites.length]}`;
                    rotationIndex++;
                }

                const eventEndDate = new Date(currentDate);
                eventEndDate.setDate(currentDate.getDate() + 1);
                const endDateString = toICSDate(eventEndDate);

                events.push({
                    start: dateString,
                    end: endDateString,
                    summary: summary,
                    description: description
                });
                count++;
            }
        });

        if (autoPCT) {
            const pctStartDate = new Date(maxCycleEndDate);
            pctStartDate.setDate(pctStartDate.getDate() + Math.round(5 * maxHalfLife));
            const startString = toICSDate(pctStartDate);

            const pctEndDate = new Date(pctStartDate);
            pctEndDate.setDate(pctStartDate.getDate() + 1);
            const endString = toICSDate(pctEndDate);

            events.push({
                start: startString,
                end: endString,
                summary: stealthMode ? content.cycleArchitect.stealthPctAlias : content.cycleArchitect.pctEventSummary,
                description: content.cycleArchitect.pctEventDescription
            });
        }

        let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nCALSCALE:GREGORIAN\nPRODID:-//MrXSteroid//CycleArchitect//EN\n";
        events.forEach(e => {
            icsContent += "BEGIN:VEVENT\n";
            icsContent += `DTSTART;VALUE=DATE:${e.start}\n`;
            icsContent += `DTEND;VALUE=DATE:${e.end}\n`;
            icsContent += `SUMMARY:${e.summary}\n`;
            icsContent += `DESCRIPTION:${e.description}\n`;
            icsContent += "END:VEVENT\n";
        });
        icsContent += "END:VCALENDAR";

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', 'My_Cycle_Plan.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [startDate, compounds, stealthMode, autoRotate, autoPCT, content]);

    return {
        isUnlocked,
        handleVerify,
        startDate,
        setStartDate,
        stealthMode,
        setStealthMode,
        autoRotate,
        setAutoRotate,
        autoPCT,
        setAutoPCT,
        compounds,
        addCompound,
        removeCompound,
        updateCompound,
        loadPreset,
        generateICS
    };
};