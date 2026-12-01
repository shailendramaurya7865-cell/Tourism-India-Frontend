export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; // Zero-based current page
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export function extractPageContent<T>(response: unknown): T[] {
  const payload = isRecord(response) && 'data' in response ? response['data'] : response;

  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (isRecord(payload) && Array.isArray(payload['content'])) {
    return payload['content'] as T[];
  }

  throw new TypeError('The list API returned an invalid response.');
}

export function normalizePageResponse<T>(
  response: unknown,
  page: number,
  size: number,
): PageResponse<T> {
  if (!Number.isInteger(page) || page < 0 || !Number.isInteger(size) || size <= 0) {
    throw new RangeError('Page and page size must be non-negative and positive integers.');
  }

  const payload = isRecord(response) && 'data' in response ? response['data'] : response;

  if (Array.isArray(payload)) {
    const totalElements = payload.length;
    const totalPages = Math.ceil(totalElements / size);
    const start = page * size;
    const content = payload.slice(start, start + size) as T[];

    return {
      content,
      totalElements,
      totalPages,
      size,
      number: page,
      numberOfElements: content.length,
      first: page === 0,
      last: page >= totalPages - 1,
      empty: content.length === 0,
    };
  }

  if (!isRecord(payload) || !Array.isArray(payload['content'])) {
    throw new TypeError('The list API returned an invalid page response.');
  }

  const content = payload['content'] as T[];
  const totalElements = finiteNumber(payload['totalElements'], content.length);
  const currentPage = finiteNumber(payload['number'], page);
  const pageSize = finiteNumber(payload['size'], size);
  const totalPages = finiteNumber(payload['totalPages'], Math.ceil(totalElements / pageSize));

  return {
    content,
    totalElements,
    totalPages,
    size: pageSize,
    number: currentPage,
    numberOfElements: finiteNumber(payload['numberOfElements'], content.length),
    first: typeof payload['first'] === 'boolean' ? payload['first'] : currentPage === 0,
    last: typeof payload['last'] === 'boolean' ? payload['last'] : currentPage >= totalPages - 1,
    empty: typeof payload['empty'] === 'boolean' ? payload['empty'] : content.length === 0,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}
