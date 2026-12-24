'use client'

import { useEffect, useState } from 'react'

const API = process.env.NEXT_PUBLIC_FEEDBACK_API_URL!
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/**
 * - `needs-install` — iPhone/iPad browser tab; iOS only allows alerts for an
 *   app opened from the Home Screen
 * - `blocked` — permission was refused, and only the device's settings undo it
 */
type State = 'checking' | 'unsupported' | 'needs-install' | 'blocked' | 'off' | 'on'

function isAppleTouchDevice(): boolean {
  // iPads report themselves as Macs, but Macs have no touch screen.
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
}

function keyBytes(base64url: string) {
  const raw = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}/admin/push/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      'x-admin-password': sessionStorage.getItem('admin-pw') ?? '',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return (await res.json()) as T
}

/** Turns phone alerts for new feedback on or off, for this device only. */
export function PushAlerts() {
  const [state, setState] = useState<State>('checking')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    async function check() {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        setState(isAppleTouchDevice() ? 'needs-install' : 'unsupported')
        return
      }
      const reg = await navigator.serviceWorker.register(`${BASE}/admin-sw.js`, { scope: `${BASE}/admin/` })
      if (Notification.permission === 'denied') { setState('blocked'); return }
      const sub = await reg.pushManager.getSubscription()
      if (!sub) { setState('off'); return }
      // Saving is idempotent, and doing it on every visit means "on" is always
      // true at the Worker's end too, not just on this device.
      await call('subscribe', sub.toJSON())
      setState('on')
    }
    check().catch(() => {
      setState('off')
      setNote('Could not check alerts on this device.')
    })
  }, [])

  async function run(action: () => Promise<void>, failure: string) {
    setBusy(true)
    setNote('')
    try {
      await action()
    } catch (err) {
      console.error(err)
      setNote(failure)
    } finally {
      setBusy(false)
    }
  }

  const turnOn = () => run(async () => {
    // First, before any network call: iOS only shows the prompt straight
    // after a tap.
    const permission = await Notification.requestPermission()
    if (permission === 'denied') { setState('blocked'); return }
    if (permission !== 'granted') return
    const { publicKey } = await call<{ publicKey: string }>('key')
    const reg = await navigator.serviceWorker.ready
    // A leftover subscription may be tied to an old key, which would make
    // subscribe() throw.
    await (await reg.pushManager.getSubscription())?.unsubscribe()
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(publicKey),
    })
    try {
      await call('subscribe', sub.toJSON())
    } catch (err) {
      await sub.unsubscribe()
      throw err
    }
    setState('on')
  }, 'Could not turn alerts on. Try again.')

  const turnOff = () => run(async () => {
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    if (sub) {
      await call('unsubscribe', { endpoint: sub.endpoint })
      await sub.unsubscribe()
    }
    setState('off')
  }, 'Could not turn alerts off. Try again.')

  const sendTest = () => run(async () => {
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    const { sent } = await call<{ sent: number }>('test', { endpoint: sub?.endpoint ?? '' })
    setNote(sent ? 'Test sent.' : 'The test did not go through. Turn alerts off and on again.')
  }, 'Could not send a test. Try again.')

  if (state === 'checking') return null

  return (
    <div className="push-alerts retro-font">
      {state === 'needs-install' && (
        <span>Want alerts on this phone? Tap Share, then Add to Home Screen, and open Tech Support from there.</span>
      )}
      {state === 'unsupported' && <span>This browser can&apos;t show alerts.</span>}
      {state === 'blocked' && (
        <span>Alerts are blocked. Allow notifications for Tech Support in this device&apos;s settings, then reopen it.</span>
      )}
      {state === 'off' && (
        <>
          <span>Alerts are off on this device.</span>
          <button className="retro-font ticket-btn" onClick={turnOn} disabled={busy}>
            {busy ? '...' : 'turn on'}
          </button>
        </>
      )}
      {state === 'on' && (
        <>
          <span>Alerts are on for this device.</span>
          <button className="retro-font ticket-btn" onClick={sendTest} disabled={busy}>send a test</button>
          <button className="retro-font ticket-btn" onClick={turnOff} disabled={busy}>turn off</button>
        </>
      )}
      {note && <span role="status">{note}</span>}
    </div>
  )
}
