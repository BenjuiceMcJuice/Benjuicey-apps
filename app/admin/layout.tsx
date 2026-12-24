import type { Metadata, Viewport } from 'next'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Only the console is installable, so the manifest is linked here rather than
// in the root layout: a visitor who adds the public site to their Home Screen
// shouldn't end up with an app that opens on an admin login.
export const metadata: Metadata = {
  title: 'Tech Support',
  manifest: `${base}/admin.webmanifest`,
  appleWebApp: { capable: true, title: 'Tech Support', statusBarStyle: 'default' },
}

export const viewport: Viewport = { themeColor: '#f4ede0' }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
