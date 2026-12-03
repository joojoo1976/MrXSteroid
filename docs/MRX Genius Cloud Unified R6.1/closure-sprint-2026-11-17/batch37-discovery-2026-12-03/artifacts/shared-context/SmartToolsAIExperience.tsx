'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import AIInsightPanel from '@/components/smarttools/AIInsightPanel';
import { AIInsightProvider } from '@/components/smarttools/AIInsightContext';

export default function SmartToolsAIExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';
  const finalSegment = pathname.split('/').filter(Boolean).at(-1) ?? '';
  const toolSlug = /^tool-\d{3}-[a-z0-9-]+$/.test(finalSegment) ? finalSegment : null;
  // Tools 061–075 handle health data and have no approved AI transfer path or
  // AI control in their R6.1 scope.
  const aiExplanationAllowed = toolSlug !== 'tool-150-ai-performance-command-center'
    && toolSlug !== 'tool-061-hair-loss-tracker'
    && toolSlug !== 'tool-062-prostate-health-manager'
    && toolSlug !== 'tool-063-testicular-suppression-calculator'
    && toolSlug !== 'tool-064-sperm-production-optimizer'
    && toolSlug !== 'tool-065-aromatase-conversion-calculator'
    && toolSlug !== 'tool-066-estrogen-sensitivity-manager'
    && toolSlug !== 'tool-067-estrogen-balance-calculator'
    && toolSlug !== 'tool-068-gynecomastia-tracker'
    && toolSlug !== 'tool-069-detoxification-optimizer'
    && toolSlug !== 'tool-070-oxidative-stress-calculator'
    && toolSlug !== 'tool-071-antioxidant-manager'
    && toolSlug !== 'tool-072-systemic-inflammation-calculator'
    && toolSlug !== 'tool-073-immune-system-optimizer'
&& toolSlug !== 'tool-074-blood-pressure-tracker'
    && toolSlug !== 'tool-075-arterial-health-manager'
    && toolSlug !== 'tool-076-blood-viscosity-calculator';

  return (
    <AIInsightProvider>
      {children}
      {toolSlug && aiExplanationAllowed && (
        <div className="mx-auto max-w-6xl px-4 pb-6">
          <AIInsightPanel key={toolSlug} toolSlug={toolSlug} />
        </div>
      )}
    </AIInsightProvider>
  );
}