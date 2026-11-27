export const success = (res, status = 200, message = 'Success', data = {}, meta = {}) =>
  res.status(status).json({ success: true, message, data, ...meta });

export const failure = (res, status = 400, message = 'Request failed', errors = []) =>
  res.status(status).json({ success: false, message, errors });

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}