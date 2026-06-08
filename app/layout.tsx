import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'FlowGuard — Monitoring for Zapier, n8n, and Make workflows',
  description:
    'Know when client automations fail before your client notices. FlowGuard monitors Zapier, n8n, Make, and webhook workflows — and alerts you the moment something stops, runs late, or sends bad data.',
  openGraph: {
    title: 'FlowGuard — Monitoring for Zapier, n8n, and Make workflows',
    description: 'Know when client automations fail before your client notices.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
