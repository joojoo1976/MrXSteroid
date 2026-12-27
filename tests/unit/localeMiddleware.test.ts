import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';

function forwardMiddlewareRequestHeaders(response: Response): Headers {
  const names = response.headers.get('x-middleware-override-headers')
    ?.split(',')
    .map((name) => name.trim())
    .filter(Boolean) ?? [];
  const headers = new Headers();
  for (const name of names) {
    const value = response.headers.get(`x-middleware-request-${name}`);
    if (value !== null) headers.set(name, value);
  }
  return headers;
}

describe('locale middleware rewrite continuity', () => {
  it('preserves an explicit /ar prefix across the rewritten request', () => {
    const original = new NextRequest('https://example.test/ar/smarttools/body-composition/tool-149-physique-trajectory-simulator', {
      headers: { 'accept-language': 'en-US,en;q=0.9' },
    });
    const firstPass = middleware(original);
    const secondPassHeaders = forwardMiddlewareRequestHeaders(firstPass);
    const rewritten = new NextRequest('https://example.test/smarttools/body-composition/tool-149-physique-trajectory-simulator', {
      headers: secondPassHeaders,
    });

    const secondPass = middleware(rewritten);

    expect(secondPass.headers.get('x-middleware-request-x-locale')).toBe('ar');
    expect(secondPass.cookies.get('mrx_locale')?.value).toBe('ar');
  });

  it('permanently redirects a locale-prefixed legacy path to the locale-prefixed canonical route', () => {
    const response = middleware(new NextRequest('https://example.test/ar/macro'));

    expect(response.status).toBe(308);
    const location = response.headers.get('location');
    expect(location).toContain('/ar/smarttools/nutrition/tool-013-macro-optimizer');
    expect(response.cookies.get('mrx_locale')?.value).toBe('ar');
  });

  it('redirects /en/lab to its /en canonical SmartTools route without looping', () => {
    const response = middleware(new NextRequest('https://example.test/en/lab'));

    expect(response.status).toBe(308);
    const location = response.headers.get('location') || '';
    expect(location).toContain('/en/smarttools/medical-monitoring/tool-024-bloodwork-interpreter');

    const destination = new URL(location);
    const canonicalResponse = middleware(new NextRequest(destination));
    expect(canonicalResponse.status).not.toBe(308);
  });

  it('redirects unprefixed /cookie-policy to canonical /cookies', () => {
    const response = middleware(new NextRequest('https://example.test/cookie-policy'));

    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toContain('/cookies');
  });

  it('does not redirect canonical /ar/smarttools routes', () => {
    const response = middleware(
      new NextRequest('https://example.test/ar/smarttools/nutrition/tool-013-macro-optimizer')
    );

    expect(response.status).not.toBe(308);
    expect(response.headers.get('x-middleware-rewrite')).toContain(
      '/smarttools/nutrition/tool-013-macro-optimizer'
    );
    expect(response.headers.get('x-middleware-request-x-locale')).toBe('ar');
  });
});
