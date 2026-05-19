// Response formatting utility
export const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

export const sendError = (res, message = 'Error', statusCode = 500, data = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

export const sendPaginated = (res, data, pagination, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination,
    timestamp: new Date().toISOString(),
  });
};
