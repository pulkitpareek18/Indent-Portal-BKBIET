// Request logging middleware

export const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    // Log request details
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
    
    // Log request body for POST, PUT, PATCH (excluding sensitive data)
    if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
        const logBody = { ...req.body };
        
        // Remove sensitive fields from logs
        if (logBody.password) logBody.password = '[HIDDEN]';
        if (logBody.currentPassword) logBody.currentPassword = '[HIDDEN]';
        if (logBody.newPassword) logBody.newPassword = '[HIDDEN]';
        if (logBody.confirmPassword) logBody.confirmPassword = '[HIDDEN]';
        
        console.log('Request Body:', JSON.stringify(logBody, null, 2));
    }

    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
    });

    next();
};

// Simple request counter middleware
let requestCount = 0;

export const requestCounter = (req, res, next) => {
    requestCount++;
    req.requestId = requestCount;
    console.log(`Request #${requestCount}: ${req.method} ${req.originalUrl}`);
    next();
};