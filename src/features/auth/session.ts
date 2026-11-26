/**
 * Auth session, mirroring the API contract in Master Guide 8 (Sanctum bearer tokens):
 *   POST /auth/login, /auth/register, /auth/google, /auth/forgot-password, /auth/reset-password,
 *   /auth/email/resend, /auth/logout; GET|PATCH /me.
 *
 * Security rule 12: the web app keeps the token in memory plus a short-lived session store
 * (sessionStorage, 12 h), never localStorage. During the UI phase the calls below are mocked;
 * the backend phase swaps their bodies for `api.POST(...)` without changing callers.
 */
import { useSyncExternalStore } from 'react'
import { createStore } from '@/lib/store'
import type { RoleSlug, SessionUser } from '@/types/domain'

/** Each role signs in on its own page. The super admin console path is unlisted and set per deployment. */
export type Portal = 'customer' | 'restaurant' | 'admin' | 'console'

export const CONSOLE_PATH = (import.meta.env.VITE_CONSOLE_PATH || '/qz-console').replace(/\/$/, '')

const PORTAL_ROLES: Record<Portal, RoleSlug[]> = {
  customer: ['customer'],
  restaurant: ['restaurant'],
  admin: ['admin'],
  console: ['super_admin'],
}

export const LOGIN_PATH: Record<Portal, string> = {
  customer: '/login',
  restaurant: '/restaurant/login',
  admin: '/admin/login',
  console: `${CONSOLE_PATH}/login`,
}

type AccountStatus = 'active' | 'pending' | 'restricted'
interface Account extends SessionUser {
  password: string
  status: AccountStatus
}

const VERIFIED = '2026-01-10T09:00:00Z'

/** Demo accounts matching the API's DemoSeeder. Every password is "password". */
export const DEMO_ACCOUNTS: Account[] = [
  { id: 2, name: 'Ali Raza', email: 'customer@quickzaika.pk', phone: '03001234567', role: 'customer', avatar_url: '/images/demo/avatar-1.jpg', email_verified_at: VERIFIED, password: 'password', status: 'active' },
  { id: 3, name: 'Sana Khan', email: 'sana@quickzaika.pk', phone: '03007654321', role: 'customer', avatar_url: '/images/demo/avatar-2.jpg', email_verified_at: VERIFIED, password: 'password', status: 'active' },
  { id: 5, name: 'Kamran Butt', email: 'partner1@quickzaika.pk', phone: '03201111111', role: 'restaurant', avatar_url: null, restaurant_slug: 'lahori-nihari-house', email_verified_at: VERIFIED, password: 'password', status: 'active' },
  { id: 6, name: 'Bilal Ahmed', email: 'partner.pending@quickzaika.pk', phone: '03201111122', role: 'restaurant', avatar_url: null, email_verified_at: VERIFIED, password: 'password', status: 'pending' },
  { id: 1, name: 'Ayesha Admin', email: 'admin@quickzaika.pk', phone: '03000000001', role: 'admin', avatar_url: '/images/demo/avatar-3.jpg', email_verified_at: VERIFIED, password: 'password', status: 'active' },
  { id: 9, name: 'Platform Owner', email: 'owner@quickzaika.pk', phone: '03000000009', role: 'super_admin', avatar_url: null, email_verified_at: VERIFIED, password: 'password', status: 'active' },
]

/** Demo accounts a given login page may suggest. Staff accounts only appear on their own page. */
export const demoAccountsFor = (portal: Portal) => DEMO_ACCOUNTS.filter((a) => PORTAL_ROLES[portal].includes(a.role))

/* ---------------- token + user: memory, mirrored to sessionStorage ---------------- */

interface Auth {
  token: string
  user: SessionUser
  expires_at: number
}

const KEY = 'qz.auth'
const TTL_MS = 12 * 60 * 60 * 1000
const listeners = new Set<() => void>()

function readSession(): Auth | null {
  try {
    localStorage.removeItem('qz.session') // pre-Sanctum mock stored the user here
    localStorage.removeItem('qz.token')
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const a = JSON.parse(raw) as Auth
    return a.expires_at > Date.now() ? a : null
  } catch {
    return null
  }
}

let auth: Auth | null = readSession()

function writeSession(next: Auth | null) {
  auth = next
  try {
    if (next) sessionStorage.setItem(KEY, JSON.stringify(next))
    else sessionStorage.removeItem(KEY)
  } catch {
    /* blocked storage: the token still lives in memory for this tab */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Bearer token for the API client. */
export const getToken = () => (auth && auth.expires_at > Date.now() ? auth.token : null)

export const sessionStore = { get: () => auth?.user ?? null }

export const useSession = () => useSyncExternalStore(subscribe, () => auth?.user ?? null)

function issue(user: SessionUser) {
  const token = `${user.id}|${crypto.getRandomValues(new Uint32Array(4)).join('')}`
  writeSession({ token, user, expires_at: Date.now() + TTL_MS })
  return user
}

/* ---------------- helpers ---------------- */

export function homeFor(role: RoleSlug): string {
  if (role === 'restaurant') return '/restaurant'
  if (role === 'admin' || role === 'super_admin') return '/admin'
  return '/'
}

export function loginPathFor(role: RoleSlug): string {
  if (role === 'restaurant') return LOGIN_PATH.restaurant
  if (role === 'admin') return LOGIN_PATH.admin
  if (role === 'super_admin') return LOGIN_PATH.console
  return LOGIN_PATH.customer
}

export type AuthErrorCode = 'invalid' | 'taken' | 'throttled' | 'pending' | 'restricted' | 'wrong_portal' | 'expired'

export class AuthError extends Error {
  code: AuthErrorCode
  /** Seconds until another attempt is allowed (throttled). */
  retryAfter: number
  /** For wrong_portal: where this account signs in. */
  portal?: Portal

  constructor(code: AuthErrorCode, retryAfter = 0, portal?: Portal) {
    super(code)
    this.code = code
    this.retryAfter = retryAfter
    this.portal = portal
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Mirrors the API limit: login and registration, 5 per minute per IP (Master Guide 8.4). */
const attempts: number[] = []
function throttle() {
  const now = Date.now()
  while (attempts.length && now - attempts[0]! > 60_000) attempts.shift()
  if (attempts.length >= 5) throw new AuthError('throttled', Math.ceil((60_000 - (now - attempts[0]!)) / 1000))
  attempts.push(now)
}

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Accounts created through the sign-up forms during the demo (passwords stored hashed). */
interface Registered extends SessionUser {
  password_hash: string
  status: AccountStatus
  restaurant_name?: string
}
const registeredStore = createStore<Registered[]>('qz.demo.accounts', [])

const findAccount = (email: string) => {
  const e = email.trim().toLowerCase()
  return DEMO_ACCOUNTS.find((a) => a.email === e) ?? registeredStore.get().find((a) => a.email === e)
}

const strip = <T extends SessionUser>(a: T): SessionUser => ({
  id: a.id,
  name: a.name,
  email: a.email,
  phone: a.phone,
  role: a.role,
  avatar_url: a.avatar_url,
  email_verified_at: a.email_verified_at ?? null,
  ...(a.restaurant_slug ? { restaurant_slug: a.restaurant_slug } : {}),
})

/* ---------------- endpoints (mocked) ---------------- */

/** POST /auth/login. Each portal accepts only its own roles. */
export async function login(email: string, password: string, portal: Portal): Promise<SessionUser> {
  throttle()
  await wait(500)
  const account = findAccount(email)
  const ok = account && ('password' in account ? account.password === password : account.password_hash === (await sha256(password)))
  if (!account || !ok) throw new AuthError('invalid')

  if (!PORTAL_ROLES[portal].includes(account.role)) {
    // Point customers and partners to their own page; never reveal that a staff account exists.
    const home: Portal | undefined = account.role === 'customer' ? 'customer' : account.role === 'restaurant' ? 'restaurant' : undefined
    if (home && (portal === 'customer' || portal === 'restaurant')) throw new AuthError('wrong_portal', 0, home)
    throw new AuthError('invalid')
  }
  if (account.status === 'restricted') throw new AuthError('restricted')
  if (account.status === 'pending') throw new AuthError('pending')
  return issue(strip(account))
}

/** POST /auth/google: the browser gets a Google ID token, the API verifies it and issues a Sanctum token. Customers only. */
export async function loginWithGoogle(): Promise<SessionUser> {
  await wait(700)
  return issue({
    id: 4,
    name: 'Google Demo',
    email: 'google.demo@quickzaika.pk',
    phone: '',
    role: 'customer',
    avatar_url: null,
    email_verified_at: new Date().toISOString(),
  })
}

/** POST /auth/register: customer account, verification email sent, token issued. */
export async function register(input: { name: string; email: string; phone: string; password: string }): Promise<SessionUser> {
  throttle()
  await wait(600)
  if (findAccount(input.email)) throw new AuthError('taken')
  const user: SessionUser = {
    id: Date.now(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone,
    role: 'customer',
    avatar_url: null,
    email_verified_at: null,
  }
  const password_hash = await sha256(input.password)
  registeredStore.set((l) => [...l, { ...user, password_hash, status: 'active' }])
  return issue(user)
}

/** Restaurant owner sign-up (UC-1.6): owner account + restaurant with approval_status pending. No token until approved. */
export async function registerPartner(input: {
  name: string
  email: string
  phone: string
  password: string
  restaurant_name: string
  restaurant_phone: string
  city: string
  address: string
  cuisine: string
  business_type: string
}): Promise<void> {
  throttle()
  await wait(800)
  if (findAccount(input.email)) throw new AuthError('taken')
  const hash = await sha256(input.password)
  registeredStore.set((l) => [
    ...l,
    {
      id: Date.now(),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      role: 'restaurant',
      avatar_url: null,
      email_verified_at: null,
      password_hash: hash,
      status: 'pending',
      restaurant_name: input.restaurant_name.trim(),
    },
  ])
}

/** POST /auth/email/resend */
export async function resendVerification(): Promise<void> {
  await wait(500)
}

/** Demo stand-in for clicking the link in the verification email (GET /auth/email/verify/{id}/{hash}). */
export function markEmailVerifiedDemo() {
  if (!auth) return
  const user = { ...auth.user, email_verified_at: new Date().toISOString() }
  registeredStore.set((l) => l.map((a) => (a.email === user.email ? { ...a, email_verified_at: user.email_verified_at } : a)))
  writeSession({ ...auth, user })
}

/** POST /auth/forgot-password: always answers the same way so it cannot reveal which emails exist. */
export async function forgotPassword(_email: string): Promise<void> {
  throttle()
  await wait(600)
}

/** POST /auth/reset-password */
export async function resetPassword(input: { token: string; email: string; password: string }): Promise<void> {
  throttle()
  await wait(600)
  if (!input.token) throw new AuthError('expired')
  const hash = await sha256(input.password)
  registeredStore.set((l) => l.map((a) => (a.email === input.email.trim().toLowerCase() ? { ...a, password_hash: hash } : a)))
}

/** POST /auth/logout: revokes the token. Returns the login page for the role that signed out. */
export function logout(): string {
  const role = auth?.user.role
  writeSession(null)
  return role ? loginPathFor(role) : LOGIN_PATH.customer
}

/** PATCH /me */
export function updateProfile(patch: Partial<Pick<SessionUser, 'name' | 'phone' | 'email'>>) {
  if (auth) writeSession({ ...auth, user: { ...auth.user, ...patch } })
}
