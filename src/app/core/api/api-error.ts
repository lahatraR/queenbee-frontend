import { HttpErrorResponse } from '@angular/common/http';

/** API error in the RFC 9457 "problem detail" format returned by queenbee-backend. */
export interface ApiError {
  /** HTTP status; 0 when the server could not be reached. */
  status: number;
  /** Last segment of the problem type, e.g. "account-locked". */
  code: string | null;
  detail: string | null;
  /** Business rule code, e.g. "INVALID_CURRENT_PASSWORD" (problem type "business-rule"). */
  errorCode: string | null;
  lockedUntil: Date | null;
}

export function toApiError(error: unknown): ApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return { status: 0, code: null, detail: null, errorCode: null, lockedUntil: null };
  }
  const body = typeof error.error === 'object' && error.error !== null ? error.error : {};
  const type = typeof body.type === 'string' ? body.type : null;
  return {
    status: error.status,
    code: type ? (type.split('/').pop() ?? null) : null,
    detail: typeof body.detail === 'string' ? body.detail : null,
    errorCode: typeof body.errorCode === 'string' ? body.errorCode : null,
    lockedUntil: typeof body.lockedUntil === 'string' ? new Date(body.lockedUntil) : null,
  };
}
