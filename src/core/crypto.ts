import {
  createHash,
  randomInt,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import argon2 from 'argon2';

export const hashSecret = (value: string) =>
  createHash('sha256').update(value).digest('hex');
export const createOtp = () => randomInt(100000, 999999).toString();
export const createOpaqueToken = () => randomBytes(48).toString('base64url');
export const hashPassword = (value: string) =>
  argon2.hash(value, { type: argon2.argon2id });
export const verifyPassword = (hash: string, value: string) =>
  argon2.verify(hash, value);
export const safeCompare = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};
