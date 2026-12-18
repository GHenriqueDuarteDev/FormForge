import { hash, verify } from '@node-rs/argon2'

/** Argon2id — valor numérico do enum Algorithm.Argon2id (@node-rs/argon2) */
const ARGON2ID = 2

const ARGON2_OPTIONS = {
  algorithm: ARGON2ID,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
  outputLen: 32,
}

export function hashPassword(password: string) {
  return hash(password, ARGON2_OPTIONS)
}

export function verifyPassword(password: string, passwordHash: string) {
  return verify(passwordHash, password, ARGON2_OPTIONS)
}
