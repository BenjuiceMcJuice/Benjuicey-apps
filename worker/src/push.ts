// Web Push to Ben's own devices — a notification for every new submission.
//
// Hand-rolled on WebCrypto because the `web-push` npm package needs Node's
// crypto. Two standards do the work:
//   RFC 8292 (VAPID)      — a signed token saying who is sending
//   RFC 8291 / aes128gcm  — the payload, encrypted for one device
//
// The VAPID key pair is made on first use and kept in Firestore at
// `config/vapid`, so there is no secret to set by hand. Don't delete that
// document: devices subscribe against its public key, so a new pair means every
// device has to turn alerts on again.

import { base64url } from './auth'
import {
  createDocument, deleteDocument, getDocument, listDocuments, setDocument,
} from './firestore'

const SUBSCRIPTIONS = 'pushSubscriptions'
/** Push services want a way to reach the sender; Apple rejects a token without one. */
const VAPID_SUBJECT = 'https://benjuicey-apps.pages.dev'
/** How long a push service holds an alert for a phone that's off or offline. */
const TTL_SECONDS = 3 * 24 * 60 * 60
const MESSAGE_PREVIEW = 180

export interface PushSubscription {
  endpoint: string
  p256dh: string
  auth: string
}

/** What the service worker (public/admin-sw.js) receives. */
export interface PushPayload {
  title: string
  body: string
  ref?: string
}

export interface PushResult {
  sent: number
  failed: number
}

interface VapidKeys {
  publicKey: string
  privateKey: CryptoKey
}

function fromBase64url(s: string): Uint8Array {
  return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

const utf8 = (s: string) => new TextEncoder().encode(s)

// ─── VAPID ───────────────────────────────────────────────────────────

async function getVapidKeys(projectId: string, token: string): Promise<VapidKeys> {
  let stored = await getDocument(projectId, token, 'config', 'vapid')
  if (!stored) {
    const pair = (await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'],
    )) as CryptoKeyPair
    const fresh = {
      publicKey: base64url((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer),
      privateJwk: JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey)),
      createdAt: new Date(),
    }
    // If another request got there first, use the pair it saved.
    stored = (await createDocument(projectId, token, 'config', 'vapid', fresh))
      ? fresh
      : await getDocument(projectId, token, 'config', 'vapid')
    if (!stored) throw new Error('VAPID keys could not be stored')
  }
  const privateKey = await crypto.subtle.importKey(
    'jwk', JSON.parse(stored.privateJwk as string),
    { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'],
  )
  return { publicKey: stored.publicKey as string, privateKey }
}

export async function getVapidPublicKey(projectId: string, token: string): Promise<string> {
  return (await getVapidKeys(projectId, token)).publicKey
}

async function vapidHeader(endpoint: string, keys: VapidKeys): Promise<string> {
  const head = base64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))
  const claims = base64url(JSON.stringify({
    aud: new URL(endpoint).origin,
    // The limit is 24 hours; half that leaves room for clock drift.
    exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
    sub: VAPID_SUBJECT,
  }))
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, utf8(`${head}.${claims}`),
  )
  return `vapid t=${head}.${claims}.${base64url(signature)}, k=${keys.publicKey}`
}

// ─── payload encryption ──────────────────────────────────────────────

async function hkdf(
  salt: Uint8Array, secret: Uint8Array, info: Uint8Array, bytes: number,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8,
  ))
}

async function encryptPayload(sub: PushSubscription, plaintext: Uint8Array): Promise<Uint8Array> {
  const devicePublic = fromBase64url(sub.p256dh)
  const deviceKey = await crypto.subtle.importKey(
    'raw', devicePublic, { name: 'ECDH', namedCurve: 'P-256' }, false, [],
  )
  const ours = (await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'],
  )) as CryptoKeyPair
  const ourPublic = new Uint8Array((await crypto.subtle.exportKey('raw', ours.publicKey)) as ArrayBuffer)
  const shared = new Uint8Array(await crypto.subtle.deriveBits(
    // workers-types calls this field `$public`; the runtime wants `public`.
    { name: 'ECDH', public: deviceKey } as unknown as SubtleCryptoDeriveKeyAlgorithm,
    ours.privateKey, 256,
  ))

  const secret = await hkdf(
    fromBase64url(sub.auth), shared,
    concat(utf8('WebPush: info\0'), devicePublic, ourPublic), 32,
  )
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const contentKey = await crypto.subtle.importKey(
    'raw', await hkdf(salt, secret, utf8('Content-Encoding: aes128gcm\0'), 16),
    'AES-GCM', false, ['encrypt'],
  )
  const nonce = await hkdf(salt, secret, utf8('Content-Encoding: nonce\0'), 12)
  // The trailing 0x02 marks the last (here, only) record.
  const sealed = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce }, contentKey, concat(plaintext, new Uint8Array([2])),
  ))

  const recordSize = new Uint8Array([0, 0, 0x10, 0]) // 4096, big-endian
  return concat(salt, recordSize, new Uint8Array([ourPublic.length]), ourPublic, sealed)
}

// ─── subscriptions ───────────────────────────────────────────────────

/** One document per device, keyed by a hash of its endpoint. */
async function subscriptionId(endpoint: string): Promise<string> {
  return base64url(await crypto.subtle.digest('SHA-256', utf8(endpoint)))
}

/** Checks a subscription sent by the browser; `null` means it isn't usable. */
export function parseSubscription(input: unknown): PushSubscription | null {
  const s = input as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null
  const endpoint = s?.endpoint
  const p256dh = s?.keys?.p256dh
  const auth = s?.keys?.auth
  if (typeof endpoint !== 'string' || typeof p256dh !== 'string' || typeof auth !== 'string') return null
  try {
    if (new URL(endpoint).protocol !== 'https:') return null
    if (fromBase64url(p256dh).length !== 65 || fromBase64url(auth).length !== 16) return null
  } catch {
    return null
  }
  return { endpoint, p256dh, auth }
}

export async function saveSubscription(
  projectId: string, token: string, sub: PushSubscription,
): Promise<void> {
  await setDocument(projectId, token, SUBSCRIPTIONS, await subscriptionId(sub.endpoint), {
    ...sub, savedAt: new Date(),
  })
}

export async function removeSubscription(
  projectId: string, token: string, endpoint: string,
): Promise<void> {
  await deleteDocument(projectId, token, SUBSCRIPTIONS, await subscriptionId(endpoint))
}

// ─── sending ─────────────────────────────────────────────────────────

/**
 * Sends to every subscribed device, or just `onlyEndpoint`. A device that has
 * gone (alerts turned off, app deleted) is dropped from the list. Never throws
 * for a single device's failure — it's logged and counted.
 */
export async function sendPush(
  projectId: string, token: string, payload: PushPayload, onlyEndpoint?: string,
): Promise<PushResult> {
  const all = (await listDocuments(projectId, token, SUBSCRIPTIONS)) as unknown as PushSubscription[]
  const targets = onlyEndpoint ? all.filter(s => s.endpoint === onlyEndpoint) : all
  if (targets.length === 0) return { sent: 0, failed: 0 }

  const keys = await getVapidKeys(projectId, token)
  const plaintext = utf8(JSON.stringify(payload))
  const outcomes = await Promise.all(targets.map(async sub => {
    try {
      const res = await fetch(sub.endpoint, {
        method: 'POST',
        headers: {
          Authorization: await vapidHeader(sub.endpoint, keys),
          'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream',
          TTL: String(TTL_SECONDS),
          Urgency: 'high',
        },
        body: await encryptPayload(sub, plaintext),
      })
      if (res.ok) return true
      console.error(`push failed (${res.status}): ${await res.text()}`)
      if (res.status === 404 || res.status === 410) {
        await removeSubscription(projectId, token, sub.endpoint)
      }
    } catch (err) {
      console.error('push failed', err)
    }
    return false
  }))
  const sent = outcomes.filter(Boolean).length
  return { sent, failed: outcomes.length - sent }
}

export function submissionPayload(sub: {
  ref: string; appName: string; type: string; name: string; message: string
}): PushPayload {
  // Counted in characters, not UTF-16 units, so an emoji is never cut in half.
  const chars = [...sub.message.replace(/\s+/g, ' ')]
  const preview = chars.length > MESSAGE_PREVIEW
    ? `${chars.slice(0, MESSAGE_PREVIEW).join('')}…`
    : chars.join('')
  return {
    title: `${sub.appName}: new ${sub.type}`.slice(0, 120),
    body: `${sub.name.slice(0, 60)} — ${preview}`,
    ref: sub.ref,
  }
}
