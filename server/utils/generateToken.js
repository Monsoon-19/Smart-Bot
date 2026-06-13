const jwt = require('jsonwebtoken');

/**
 * Generate access token (15 minutes)
 */
const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
};

/**
 * Generate refresh token (7 days)
 */
const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
};

/**
 * Set auth cookies on response
 */
const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
  const cookieSecure = process.env.COOKIE_SECURE === 'true' || isProduction;

  const commonOptions = {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: isProduction ? 'strict' : 'lax',
    ...(cookieDomain && { domain: cookieDomain }),
  };

  // Access token cookie (15 minutes)
  res.cookie('accessToken', accessToken, {
    ...commonOptions,
    maxAge: 15 * 60 * 1000,
  });

  // Refresh token cookie (7 days)
  res.cookie('refreshToken', refreshToken, {
    ...commonOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
};

/**
 * Clear auth cookies
 */
const clearAuthCookies = (res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken', { path: '/api/auth' });
};

module.exports = { generateAccessToken, generateRefreshToken, setAuthCookies, clearAuthCookies };
