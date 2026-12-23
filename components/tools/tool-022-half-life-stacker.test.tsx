import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool022HalfLifeStacker from './tool-022-half-life-stacker';

describe('Tool 022 reduced-confidence and validation UI', () => {
  afterEach(cleanup);

  it('shows the bilingual limitation notice and no synthetic confidence value', () => {
    const { container } = render(withToolPreferences(<Tool022HalfLifeStacker />, 'ar', 'metric'));

    fireEvent.click(screen.getByRole('button', { name: 'تستوستيرون إينانثات' }));
    fireEvent.change(screen.getByLabelText('طول الدورة (أسابيع)'), { target: { value: '12' } });
    fireEvent.change(screen.getByLabelText('وتيرة الحقن'), { target: { value: '1x-week' } });

    expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    expect(screen.getByText(/لا يُعرض نطاق مرجعي/)).toBeInTheDocument();
    expect(screen.getByText(/لا تستخدم هذه قيم التوقيت/)).toBeInTheDocument();
    expect(screen.getByText(/لم تُقيَّم/)).toBeInTheDocument();
    expect(screen.queryByText(/درجة الثقة|Confidence Score/)).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('dir', 'rtl');
  });

  it('prevents invalid cycle-length input from producing a result', () => {
    const { container } = render(withToolPreferences(<Tool022HalfLifeStacker />, 'en', 'metric'));

    fireEvent.change(screen.getByLabelText('Cycle length (weeks)'), { target: { value: '0' } });

    expect(screen.getByRole('alert')).toHaveTextContent('outside the accepted range');
    expect(container.querySelector('[data-r6-summary="full"]')).toBeNull();
  });
});
