
const logger = require('../config/logger');

function errorHandler(err, req, res, _next) {
    logger.error(
        {
            err,
            method: req.method,
            url: req.originalUrl
        },
        'Error en la solicitud'
    );

    const requestedStatus = Number(err.statusCode || err.status);

    const statusCode =
        Number.isInteger(requestedStatus) &&
        requestedStatus >= 400 &&
        requestedStatus <= 599
            ? requestedStatus
            : 500;

    res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? 'Error interno del servidor'
            : err.message || 'Error en la solicitud'
    });
}

module.exports = errorHandler;
