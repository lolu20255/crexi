import { HttpErrorResponse } from '@angular/common/http';

/** Flattens a Nest error body ({ message: string | string[] }) into messages the UI can list. */
export function extractMessages(error: unknown): string[] {
  if (!(error instanceof HttpErrorResponse)) return ['Something went wrong. Try again.'];
  const message = error.error?.message;
  if (Array.isArray(message)) return message;
  return [typeof message === 'string' ? message : `Request failed (${error.status})`];
}
