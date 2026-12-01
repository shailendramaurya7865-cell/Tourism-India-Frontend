import { describe, expect, it } from 'vitest';

import { extractPageContent, normalizePageResponse } from './page-response.model';

describe('page response helpers', () => {
  it('normalizes the API envelope containing a Spring page', () => {
    const response = normalizePageResponse<{ name: string }>(
      {
        success: true,
        message: 'States loaded successfully',
        data: {
          content: [{ name: 'Sikkim' }],
          number: 0,
          size: 10,
          numberOfElements: 1,
          totalElements: 15,
          totalPages: 2,
          first: true,
          last: false,
          empty: false,
        },
      },
      0,
      10,
    );

    expect(response.content).toEqual([{ name: 'Sikkim' }]);
    expect(response.totalElements).toBe(15);
    expect(response.totalPages).toBe(2);
    expect(response.last).toBe(false);
  });

  it('locally paginates array responses when an endpoint has no page envelope', () => {
    const response = normalizePageResponse<number>([1, 2, 3, 4, 5], 1, 2);

    expect(response.content).toEqual([3, 4]);
    expect(response.totalElements).toBe(5);
    expect(response.totalPages).toBe(3);
    expect(response.last).toBe(false);
  });

  it('extracts list content from either arrays or page envelopes', () => {
    expect(extractPageContent<number>({ data: [1, 2] })).toEqual([1, 2]);
    expect(
      extractPageContent<number>({
        data: { content: [3, 4], totalElements: 2 },
      }),
    ).toEqual([3, 4]);
  });

  it('rejects malformed list responses', () => {
    expect(() => normalizePageResponse([], 0, 0)).toThrow(
      'Page and page size must be non-negative and positive integers.',
    );
    expect(() => extractPageContent(null)).toThrow('The list API returned an invalid response.');
  });
});
