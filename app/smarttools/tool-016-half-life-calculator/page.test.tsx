import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import Page from './page';

describe('Tool 016 Page Route', () => {
  it('renders the Tool 016 component directly', () => {
    const { container } = render(<Page />);
    expect(container.querySelector('[data-r6-tool="tool-016-half-life-calculator"]')).not.toBeNull();
  });
});
