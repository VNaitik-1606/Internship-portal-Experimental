const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// Signs a JWT for the user and sets it as an httpOnly cookie, then sends the JSON response
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  const days = Number(process.env.COOKIE_EXPIRE_DAYS) || 7;

  const cookieOptions = {
    expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({ success: true, token, user: user.toSafeObject ? user.toSafeObject() : user });
};

module.exports = { generateToken, sendTokenResponse };
