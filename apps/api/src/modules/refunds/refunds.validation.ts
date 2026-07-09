// refunds validation — the Refunds module exposes no write endpoints (every
// Refund is created internally by returns.service.ts's approval flow), so
// there are no request schemas to validate here. List/getById reuse the
// shared pagination/id-param schemas from utils/commonValidation.ts.
export {};
