const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: Bearer TOKEN

  if (!token || token === 'null' || token === 'undefined') {
    return res.status(401).json({ error: 'Accès refusé. Jeton manquant.', code: 'UNAUTHORIZED' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Session expirée. Veuillez vous reconnecter.', code: 'TOKEN_EXPIRED' });
      }
      return res.status(401).json({ error: 'Jeton invalide ou expiré.', code: 'INVALID_TOKEN' });
    }
    
    req.user = user;
    next();
  });
};

const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: 'Accès interdit. Rôle insuffisant.', code: 'FORBIDDEN' });
    }
    next();
  };
};

module.exports = { authenticateToken, requireRole };
