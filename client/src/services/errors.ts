export type ServiceErrorCode =
  'NOT_FOUND' | 'VALIDATION' | 'STORAGE' | 'UNAVAILABLE' | 'UNAUTHENTICATED';

export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
  }
}

export function isServiceError(error: unknown): error is ServiceError {
  return error instanceof ServiceError;
}
