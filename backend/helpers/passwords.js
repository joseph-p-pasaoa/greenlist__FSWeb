/*
Password hashing with Node's built-in scrypt | Greenlist Registry
Stored format: <salt hex>:<key hex>
*/


const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;


const hashPassword = async (password) => {
  const salt = randomBytes(16).toString('hex');
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt}:${key.toString('hex')}`;
}

const verifyPassword = async (password, stored) => {
  const [salt, key] = stored.split(':');
  if (!key) return false;
  const expected = Buffer.from(key, 'hex');
  const actual = await scryptAsync(password, salt, KEY_LENGTH);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}


module.exports = { hashPassword, verifyPassword };
