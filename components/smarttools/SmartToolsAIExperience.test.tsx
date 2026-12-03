import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const { pathname } = vi.hoisted(() => ({ pathname: { value: '/smarttools/platform-ai/tool-150-ai-performance-command-center' } }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }));
vi.mock('@/components/smarttools/AIInsightPanel', () => ({ default: () => <div>AI explainer panel</div> }));

import SmartToolsAIExperience from './SmartToolsAIExperience';

describe('SmartToolsAIExperience tool-specific availability', () => {
  afterEach(() => cleanup());

  it('does not render AI explainer for the manual-only Tool 150', () => {
    pathname.value = '/smarttools/platform-ai/tool-150-ai-performance-command-center';
    render(<SmartToolsAIExperience><p>Manual tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Manual tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 061', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-061-hair-loss-tracker';
    render(<SmartToolsAIExperience><p>Descriptive tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 062', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-062-prostate-health-manager';
    render(<SmartToolsAIExperience><p>Descriptive PSA tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive PSA tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 063', () => {
    pathname.value = '/smarttools/hormonal-health/tool-063-testicular-suppression-calculator';
    render(<SmartToolsAIExperience><p>Descriptive suppression tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive suppression tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 068', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-068-gynecomastia-tracker';
    render(<SmartToolsAIExperience><p>Descriptive gynecomastia tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive gynecomastia tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 069', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-069-detoxification-optimizer';
    render(<SmartToolsAIExperience><p>Descriptive detoxification tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive detoxification tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 067', () => {
    pathname.value = '/smarttools/hormonal-health/tool-067-estrogen-balance-calculator';
    render(<SmartToolsAIExperience><p>Descriptive balance tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive balance tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 064', () => {
    pathname.value = '/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer';
    render(<SmartToolsAIExperience><p>Descriptive sperm timeline tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive sperm timeline tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 065', () => {
    pathname.value = '/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator';
    render(<SmartToolsAIExperience><p>Descriptive exposure tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive exposure tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 066', () => {
    pathname.value = '/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager';
    render(<SmartToolsAIExperience><p>Descriptive symptom tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive symptom tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 070', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-070-oxidative-stress-calculator';
    render(<SmartToolsAIExperience><p>Descriptive oxidative-stress tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive oxidative-stress tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 071', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-071-antioxidant-manager';
    render(<SmartToolsAIExperience><p>Descriptive antioxidant tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive antioxidant tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 072', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator';
    render(<SmartToolsAIExperience><p>Descriptive systemic inflammation tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive systemic inflammation tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 073', () => {
    pathname.value = '/smarttools/medical-monitoring/tool-073-immune-system-optimizer';
    render(<SmartToolsAIExperience><p>Descriptive immune observation tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('Descriptive immune observation tool')).toBeInTheDocument();
    expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
  });

  it('does not render AI explainer for the descriptive Tool 074', () => {
pathname.value = '/smarttools/medical-monitoring/tool-074-blood-pressure-tracker';
render(<SmartToolsAIExperience><p>Descriptive blood-pressure tool</p></SmartToolsAIExperience>);
expect(screen.getByText('Descriptive blood-pressure tool')).toBeInTheDocument();
expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
});

it('does not render AI explainer for the descriptive Tool 075', () => {
  pathname.value = '/smarttools/medical-monitoring/tool-075-arterial-health-manager';
  render(<SmartToolsAIExperience><p>Descriptive arterial record</p></SmartToolsAIExperience>);
  expect(screen.getByText('Descriptive arterial record')).toBeInTheDocument();
  expect(screen.queryByText('AI explainer panel')).not.toBeInTheDocument();
});

it('keeps the shared explainer available for other tool routes', () => {
    pathname.value = '/smarttools/body-composition/tool-149-physique-trajectory-simulator';
    render(<SmartToolsAIExperience><p>Other tool</p></SmartToolsAIExperience>);
    expect(screen.getByText('AI explainer panel')).toBeInTheDocument();
  });
});