export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function isErrorBody(body: unknown): body is { code: string; message: string } {
  const candidate = body as { code?: unknown; message?: unknown } | null;
  return typeof candidate?.code === 'string' && typeof candidate.message === 'string';
}

export async function errorFromResponse(response: Response): Promise<ApiError> {
  // A proxy or a crashed server can answer with something that is not our JSON.
  const body: unknown = await response.json().catch(() => null);

  return isErrorBody(body)
    ? new ApiError(response.status, body.code, body.message)
    : new ApiError(response.status, 'UNKNOWN_ERROR', 'Something went wrong. Please try again.');
}

export function networkError(): ApiError {
  return new ApiError(
    0,
    'NETWORK_ERROR',
    'Cannot reach the server. Check your connection and try again.',
  );
}
