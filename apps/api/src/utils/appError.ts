// Operational error class — thrown intentionally, caught by errorHandler.middleware.ts.
// `errors` carries field-level validation details when applicable.
export interface FieldError {
  field: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 500,
    public code = 'INTERNAL_ERROR',
    public errors: FieldError[] = [],
  ) {
    super(message);
    this.name = 'AppError';
  }
}
