import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool068 from './tool-068-gynecomastia-tracker';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool068 />, locale, 'metric'));

const choose = (group: string, answer: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));

const typeDuration = (value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: /Symptom duration/ }), { target: { value } });
const typeSize = (value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: /Lump size/ }), { target: { value } });

const answerAll = () => {
  choose('Tenderness or itching', 'Yes');
  choose('Palpable lump', 'Yes');
  choose('Visible enlargement', 'Yes');
  choose('Milky nipple discharge', 'No');
  choose('Known prolactin disorder', 'No');
  typeDuration('12');
  typeSize('2.5');
};

describe('tool-068 descriptive UI', () => {
  it('starts EMPTY with no default answers, no default size and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-lump]')).toBeNull();
    expect(document.querySelector('[data-r6-duration]')).toBeNull();
    expect(document.body.textContent).toContain('Answered fields: 0/7');
    const firstGroup = screen.getByRole('group', { name: 'Tenderness or itching' });
    expect(firstGroup).toBeTruthy();
    expect(within(firstGroup).getByRole('button', { name: 'Not answered' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows PARTIAL until every required observation is answered', async () => {
    renderTool();
    choose('Tenderness or itching', 'Yes');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-lump]')).toBeNull();
    expect(document.body.textContent).toContain('More observations needed');
  });

  it('shows INVALID with a localized error for malformed duration', async () => {
    renderTool();
    typeDuration('abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('digits only');
    expect(document.querySelector('[data-r6-lump]')).toBeNull();
  });

  it('rejects a lump size when the lump answer is no', async () => {
    renderTool();
    choose('Palpable lump', 'No');
    typeSize('2.5');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('only when a palpable lump is reported');
  });

  it('shows FULL with the raw observations and no clinical stage', async () => {
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-lump="yes"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-size="2.5"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-duration="12"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-tenderness="yes"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-visible="yes"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-galactorrhea="no"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-prolactin="no"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-stage="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-fibrosis="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-escalation="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-warnings="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).toContain('NOT_AVAILABLE');
    expect(document.body.textContent).not.toContain('early-budding');
    expect(document.body.textContent).not.toContain('established-fibrotic');
    expect(document.body.textContent).not.toContain('clinical_evaluation_advised');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelector('[data-r6-box="2"]')?.getAttribute('data-core')).toBe('c1');
    expect(document.querySelector('[data-r6-box="3"]')?.getAttribute('data-core')).toBe('c2');
    expect(document.querySelector('[data-r6-box="7"]')?.getAttribute('data-core')).toBe('c3');
    expect(document.querySelector('[data-r6-box="9"]')?.getAttribute('data-core')).toBe('c4');
    expect(document.querySelector('[data-r6-box="12"]')?.getAttribute('data-core')).toBe('c5');
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Estrogen Balance Calculator');
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Detoxification Optimizer');
    expect(document.querySelector('[data-r6-box="5"]')?.textContent).toContain('No what-if simulation');
  });

  it('keeps export disabled until the record is complete', async () => {
    renderTool();
    const buttons = screen.getAllByRole('button', { name: 'Export CSV' });
    expect((buttons[0] as HTMLButtonElement).disabled).toBe(true);
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect((buttons[0] as HTMLButtonElement).disabled).toBe(false);
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the integer error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'متتبع التثدي' })).toBeTruthy();
    choose('ألم أو حكة', 'نعم');
    choose('كتلة ملموسة', 'نعم');
    choose('تضخم مرئي', 'نعم');
    choose('إفراز حليبي من الحلمة', 'لا');
    choose('اضطراب برولاكتين معروف', 'لا');
    fireEvent.change(screen.getByRole('textbox', { name: /مدة الأعراض/ }), { target: { value: '١٢' } });
    fireEvent.change(screen.getByRole('textbox', { name: /حجم الكتلة/ }), { target: { value: '٢٫٥' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-duration="12"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-size="2.5"]')).not.toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: /مدة الأعراض/ }), { target: { value: '٢٫٥' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('عددًا صحيحًا');
    expect(document.body.textContent).not.toContain('Gynecomastia Tracker');
  });
});
