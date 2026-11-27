const AuditLog = require('../models/AuditLog');

const logAudit = async ({
  userId = null,
  userRole = 'SYSTEM',
  action,
  entityType,
  entityId = null,
  details = {},
  ipAddress = '127.0.0.1',
  userAgent = '',
}) => {
  try {
    await AuditLog.create({
      userId,
      userRole,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
      userAgent,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('AuditLog creation failed:', error.message);
  }
};

const auditMiddleware = (action, entityType) => {
  return (req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        logAudit({
          userId: req.user ? req.user._id : null,
          userRole: req.user ? req.user.role : 'GUEST',
          action,
          entityType,
          entityId: req.params.id || req.body.id || null,
          details: {
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
          },
          ipAddress: req.ip || req.connection.remoteAddress || '127.0.0.1',
          userAgent: req.headers['user-agent'] || '',
        });
      }
    });
    next();
  };
};

module.exports = { logAudit, auditMiddleware };
