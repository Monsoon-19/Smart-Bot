const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { generateAccessToken, generateRefreshToken, setAuthCookies, clearAuthCookies } = require('../utils/generateToken');

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password });

    // Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token (hashed)
    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    await RefreshToken.create({
      userId: user._id,
      token: hashedRefresh,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Set HttpOnly cookies
    setAuthCookies(res, accessToken, refreshToken);

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token
    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    await RefreshToken.create({
      userId: user._id,
      token: hashedRefresh,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    setAuthCookies(res, accessToken, refreshToken);

    res.json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    const refreshTokenCookie = req.cookies.refreshToken;
    if (refreshTokenCookie) {
      // Invalidate all refresh tokens for this user
      await RefreshToken.deleteMany({ userId: req.user._id });
    }

    clearAuthCookies(res);
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/refresh
 */
const refresh = async (req, res, next) => {
  try {
    const refreshTokenCookie = req.cookies.refreshToken;
    if (!refreshTokenCookie) {
      return res.status(401).json({ message: 'No refresh token provided' });
    }

    // Verify the refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshTokenCookie, process.env.REFRESH_TOKEN_SECRET);
    } catch {
      clearAuthCookies(res);
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Find stored refresh tokens for user
    const storedTokens = await RefreshToken.find({ userId: decoded.userId });
    if (!storedTokens.length) {
      clearAuthCookies(res);
      return res.status(401).json({ message: 'Refresh token not found' });
    }

    // Verify against stored hashed tokens
    let validToken = null;
    for (const stored of storedTokens) {
      const isValid = await bcrypt.compare(refreshTokenCookie, stored.token);
      if (isValid) {
        validToken = stored;
        break;
      }
    }

    if (!validToken) {
      // Possible token reuse attack — invalidate all tokens
      await RefreshToken.deleteMany({ userId: decoded.userId });
      clearAuthCookies(res);
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Rotate tokens
    await RefreshToken.deleteOne({ _id: validToken._id });

    const user = await User.findById(decoded.userId);
    if (!user) {
      clearAuthCookies(res);
      return res.status(401).json({ message: 'User not found' });
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    const hashedRefresh = await bcrypt.hash(newRefreshToken, 10);
    await RefreshToken.create({
      userId: user._id,
      token: hashedRefresh,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    setAuthCookies(res, newAccessToken, newRefreshToken);

    res.json({
      message: 'Token refreshed',
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, logout, refresh, getProfile };
