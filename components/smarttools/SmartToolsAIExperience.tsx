'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import AIInsightPanel from '@/components/smarttools/AIInsightPanel';
import { AIInsightProvider } from '@/components/smarttools/AIInsightContext';

export default function SmartToolsAIExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';
  const finalSegment = pathname.split('/').filter(Boolean).at(-1) ?? '';
  const toolSlug = /^tool-\d{3}-[a-z0-9-]+$/.test(finalSegment) ? finalSegment : null;
  // Tool 062 handles health data and has no approved AI transfer path or AI
  // control in its R6.1 scope.
  const aiExplanationAllowed = toolSlug !== 'tool-150-ai-performance-command-center'
    && toolSlug !== 'tool-062-prostate-health-manager';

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
