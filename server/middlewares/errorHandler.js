// Central error handler: always answers with JSON
function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);

    const message =
        status === 401
            ? "Please log in to continue"
            : status >= 500
                ? "Internal server error"
                : err.message;

    res.status(status).json({ message });
}

module.exports = errorHandler;