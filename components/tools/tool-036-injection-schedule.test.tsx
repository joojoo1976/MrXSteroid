/**
 * Tool #036 route contract for the current R6 pipeline surface.
 * The former V3 dark-OS dashboard contract (body map, calendar, PDF, pain
 * tracker) no longer describes this route; the accepted V4 shell has its own
 * dedicated suite under components/tools/tool-036-v4. This file verifies the
 * legacy surface that actually mounts here so it cannot silently regress.
 */
import { describe, it, expect, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import Tool036InjectionSchedule from './tool-036-injection-schedule';

afterEach(() => cleanup());

describe('tool-036 current R6 injection schedule', () => {
  it('renders the CHRONO-INJECT shell and computes a schedule from the default inputs', () => {
    render(<Tool036InjectionSchedule />);
    expect(screen.getByRole('heading', { level: 1, name: 'CHRONO-INJECT OS' })).toBeInTheDocument();
    const result = screen.getByText('نتائج الجدول (R6 Pipeline)').closest('section');
    expect(result).not.toBeNull();
    expect(within(result as HTMLElement).getByText('إجمالي الحقن')).toBeInTheDocument();
    expect(within(result as HTMLElement).getByText('الحجم الأسبوعي')).toBeInTheDocument();
    expect(within(result as HTMLElement).getByText('اليوم الأكثر ازدحاماً')).toBeInTheDocument();
  });

  it('adds and removes compounds while keeping at least one row', () => {
    render(<Tool036InjectionSchedule />);
    expect(screen.getAllByPlaceholderText('المركّب')).toHaveLength(1);
    fireEvent.click(screen.getAllByRole('button', { name: 'أضف' })[0]);
    expect(screen.getAllByPlaceholderText('المركّب')).toHaveLength(2);
    const removes = screen.getAllByRole('button', { name: '✕' });
    fireEvent.click(removes[1]);
    expect(screen.getAllByPlaceholderText('المركّب')).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: '✕' })[0]).toBeDisabled();
  });

  it('adds a rotation site and recomputes without crashing', () => {
    const { container } = render(<Tool036InjectionSchedule />);
    expect(container.querySelector('main')).toHaveAttribute('dir', 'rtl');
    fireEvent.click(screen.getAllByRole('button', { name: 'أضف' })[1]);
    expect(screen.getByDisplayValue('new_site')).toBeInTheDocument();
    expect(screen.getByText('نتائج الجدول (R6 Pipeline)')).toBeInTheDocument();
  });
});
