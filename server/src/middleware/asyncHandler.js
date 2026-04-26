export function asyncHandler(fn) {
  return function wrappedAsyncRoute(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
