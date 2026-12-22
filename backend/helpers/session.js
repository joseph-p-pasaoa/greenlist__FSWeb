/*
Login sessions in a signed cookie | Greenlist Registry
*/


const { randomBytes } = require('node:crypto');

const COOKIE_NAME = 'creatorId';
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'strict',
  signed: true,
  secure: process.env.NODE_ENV === 'production'
};
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// without COOKIE_SECRET, a server restart logs everyone out
const COOKIE_SECRET = process.env.COOKIE_SECRET ?? randomBytes(32).toString('hex');


const startSession = (res, creatorId) => {
  res.cookie(COOKIE_NAME, String(creatorId), { ...COOKIE_OPTIONS, maxAge: ONE_WEEK_MS });
}

const endSession = (res) => {
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
}

const requireLogin = (req, res, next) => {
  const creatorId = Number(req.signedCookies[COOKIE_NAME]);
  if (!creatorId) {
    return res.status(401).json({ status: "fail", message: "please log in", payload: null });
  }
  req.creatorId = creatorId;
  next();
}


module.exports = { COOKIE_SECRET, startSession, endSession, requireLogin };
