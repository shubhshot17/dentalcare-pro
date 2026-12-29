export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  const status = Number(error.status ?? error.statusCode);
  const statusCode = Number.isInteger(status) && status >= 400 && status <= 599
    ? status
    : 500;
  const message = statusCode === 500
    ? 'Internal server error'
    : error.type === 'entity.parse.failed'
      ? 'Invalid JSON request body'
      : error.message;

  if (statusCode === 500) {
    console.error(error);
  }

  response.status(statusCode).json({
    error: {
      message,
    },
  });
}
