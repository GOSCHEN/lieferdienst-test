const jwt = require('jsonwebtoken');

const getAuthContext = (req) => {
  const authHeader = req.headers.authorization || '';
  
  if (!authHeader) {
    return { userId: null, riderId: null, isAdmin: false };
  }

  const token = authHeader.replace('Bearer ', '');
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return {
      userId: decoded.userId || null,
      riderId: decoded.riderId || null,
      isAdmin: decoded.isAdmin || false,
      adminId: decoded.adminId || null
    };
  } catch (error) {
    return { userId: null, riderId: null, isAdmin: false };
  }
};

const getWsAuthContext = (connectionParams) => {
  const authToken = connectionParams?.authToken || connectionParams?.Authorization || '';
  
  if (!authToken) {
    return { userId: null, riderId: null, isAdmin: false };
  }

  const token = authToken.replace('Bearer ', '');
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return {
      userId: decoded.userId || null,
      riderId: decoded.riderId || null,
      isAdmin: decoded.isAdmin || false,
      adminId: decoded.adminId || null
    };
  } catch (error) {
    return { userId: null, riderId: null, isAdmin: false };
  }
};

module.exports = { getAuthContext, getWsAuthContext };
