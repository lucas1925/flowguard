'use client'

import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Bell,
  BellOff,
  Camera,
  CheckCircle,
  ChevronDown,
  Clock,
  Copy,
  Database,
  Link,
  Mail,
  Menu,
  Shield,
  X,
  Zap,
} from 'lucide-react'

// ─── Static Data ──────────────────────────────────────────────────────────────

const MOCK_WORKFLOWS = [
  { name: 'Lead Sync → CRM', status: 'healthy', lastPing: '12 min ago', alert: '—' },
  { name: 'Invoice Parser', status: 'late', lastPing: '2h ago', alert: 'Email sent' },
  { name: 'CRM Update', status: 'healthy', lastPing: '31 min ago', alert: '—' },
]

const PLATFORM_BADGES = [
  { name: 'Zapier', color: 'border-orange-500/30 bg-orange-500/10 text-orange-400' },
  { name: 'n8n', color: 'border-red-500/30 bg-red-500/10 text-red-400' },
  { name: 'Make', color: 'border-purple-500/30 bg-purple-500/10 text-purple-400' },
  { name: 'Webhooks', color: 'border-slate-500/30 bg-slate-500/10 text-slate-400' },
]

const PAIN_CARDS = [
  {
    Icon: BellOff,
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    title: 'Silent failures',
    body: 'A workflow stops running, but nobody notices until the client asks why leads, invoices, tickets, or CRM updates are missing.',
  },
  {
    Icon: AlertTriangle,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    title: 'Bad data',
    body: 'APIs change, payload fields disappear, auth expires, or schema drift breaks downstream steps. You find out when the data is already wrong.',
  },
  {
    Icon: Copy,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    title: 'Duplicate side effects',
    body: 'Webhook retries and failed runs can create duplicate emails, CRM records, invoices, or database writes before anyone catches it.',
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    Icon: Shield,
    title: 'Create a monitor',
    body: 'Name the workflow, set the expected run interval, and add an alert email. Done in under a minute.',
  },
  {
    step: '02',
    Icon: Link,
    title: 'Add the heartbeat URL',
    body: 'Paste one unique URL as the last step in your Zapier, n8n, Make, or custom webhook workflow.',
  },
  {
    step: '03',
    Icon: Bell,
    title: 'Get alerted',
    body: 'If the workflow misses a ping or sends unexpected data, FlowGuard alerts you — before your client has any idea something went wrong.',
  },
]

const FEATURES = [
  { Icon: Activity, title: 'Heartbeat monitoring', body: 'Each workflow pings a unique URL on every run. Miss the ping, get an alert.' },
  { Icon: Bell, title: 'Missed-run alerts', body: 'Know instantly when a workflow misses its expected window.' },
  { Icon: Camera, title: 'Payload snapshots', body: 'Store the last known-good payload so you can compare it against a bad run.' },
  { Icon: Clock, title: 'Incident timeline', body: 'See exactly when a workflow stopped, how long it was down, and when it recovered.' },
  { Icon: CheckCircle, title: 'Recovery notifications', body: 'Get notified when the workflow resumes so you know the incident is resolved.' },
  { Icon: Mail, title: 'Email alerts first', body: 'Instant email alerts. Slack alerts are on the roadmap and coming soon.' },
  { Icon: Zap, title: 'Built for any automation', body: 'Zapier, n8n, Make, and custom webhooks all work the same way.' },
  { Icon: Database, title: 'Zero migration', body: 'Add one HTTP step to your existing workflow. Nothing else changes.' },
]

const USE_CASES = [
  'Lead form → CRM',
  'Payment → Invoice',
  'New customer onboarding',
  'Failed payment notification',
  'Support ticket → Slack',
  'Booking → Calendar',
  'Order fulfillment workflow',
  'Internal ops reporting',
]

const BEFORE = [
  'Client reports the issue first',
  'You dig through scattered workflow logs',
  'You have no idea when the workflow stopped',
  'You send awkward apology messages',
]

const AFTER = [
  'You get alerted automatically',
  'You know the exact last successful run',
  'You see the payload snapshot for that run',
  'You tell the client what happened and when it recovered',
]

const PRICING = [
  {
    name: 'Free Pilot',
    price: 'Free',
    period: 'for 7 days',
    sub: '5 workflows included',
    highlight: false,
    cta: 'Start free pilot',
    features: ['5 active monitors', '7-day trial', 'Email alerts', 'Heartbeat monitoring', 'Incident timeline'],
  },
  {
    name: 'Starter',
    price: '$19',
    period: '/month',
    sub: '5 workflows',
    highlight: false,
    cta: 'Get started',
    features: ['5 active monitors', 'Email alerts', 'Payload snapshots', 'Incident timeline', 'Recovery notifications'],
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/month',
    sub: '25 workflows',
    highlight: true,
    cta: 'Get started',
    features: ['25 active monitors', 'Email alerts', 'Payload snapshots', 'Incident timeline', 'Recovery notifications', 'Priority support'],
  },
  {
    name: 'Agency',
    price: '$149',
    period: '/month',
    sub: '100 workflows',
    highlight: false,
    cta: 'Get started',
    features: ['100 active monitors', 'Email alerts', 'Payload snapshots', 'Incident timeline', 'Recovery notifications', 'Priority support', 'Multi-client view'],
  },
]

const FAQS = [
  {
    q: 'Does this replace Zapier, n8n, or Make?',
    a: 'No. FlowGuard monitors the workflows you already have. It sits on top of your current automation stack without requiring any rebuild or migration.',
  },
  {
    q: 'How hard is setup?',
    a: 'Add one HTTP request or webhook step at the end of your workflow. If your automation platform can make an HTTP GET request, you can set up a monitor in under 5 minutes.',
  },
  {
    q: 'What happens when a workflow misses a run?',
    a: 'FlowGuard sends an alert immediately and creates an incident timeline showing when the workflow last ran, how long it was down, and when it recovered.',
  },
  {
    q: 'Can I use it for client workflows?',
    a: 'Yes. FlowGuard is designed specifically for consultants and agencies managing automation workflows across multiple clients.',
  },
  {
    q: 'Do you support Slack alerts?',
    a: 'Email alerts are available now. Slack alerts are on the roadmap. Early customers get direct input on feature prioritization.',
  },
  {
    q: 'Do I need to migrate anything?',
    a: 'No. FlowGuard sits on top of your current automation stack. You add one heartbeat URL to each workflow you want to monitor. Nothing else changes.',
  },
]

// ─── Small Shared Components ──────────────────────────────────────────────────

function CheckItem({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-slate-300">
      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
      {text}
    </li>
  )
}

function CrossItem({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-slate-400">
      <X className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
      {text}
    </li>
  )
}

// ─── Dashboard Mockup ─────────────────────────────────────────────────────────

function DashboardMockup() {
  return (
    <div className="relative">
      {/* ambient glow */}
      <div
        aria-hidden
        className="absolute -inset-6 rounded-3xl bg-blue-500/10 blur-3xl pointer-events-none"
      />

      {/* window shell */}
      <div className="relative rounded-2xl border border-slate-700/60 bg-[#0D1421] overflow-hidden shadow-2xl shadow-black/60 glow-blue">
        {/* browser chrome */}
        <div className="flex items-center gap-2 px-4 py-3 bg-[#111827] border-b border-slate-700/50">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/60" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <span className="w-3 h-3 rounded-full bg-green-500/60" />
          </div>
          <div className="flex-1 mx-4">
            <div className="bg-slate-800 rounded-md text-center text-[11px] text-slate-500 py-1 px-3 font-mono">
              flowguard.io/dashboard
            </div>
          </div>
          <div className="w-14" />
        </div>

        {/* app top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#0D1421] border-b border-slate-700/40">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="text-white text-[11px] font-bold">F</span>
            </div>
            <span className="text-sm font-semibold text-white">FlowGuard</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 text-[11px] font-semibold border border-amber-500/25 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              1 Alert active
            </span>
          </div>
        </div>

        {/* stats strip */}
        <div className="grid grid-cols-4 border-b border-slate-700/40">
          {[
            { label: 'Monitors', value: '7', cls: 'text-white' },
            { label: 'Healthy', value: '6', cls: 'text-emerald-400' },
            { label: 'Alerts', value: '1', cls: 'text-amber-400' },
            { label: 'Avg uptime', value: '99.2%', cls: 'text-blue-400' },
          ].map((s) => (
            <div key={s.label} className="px-4 py-2.5 border-r border-slate-700/40 last:border-r-0">
              <div className={`text-sm font-bold ${s.cls}`}>{s.value}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* table head */}
        <div className="grid grid-cols-4 px-4 py-2 bg-slate-800/20 border-b border-slate-700/30">
          {['Workflow', 'Status', 'Last ping', 'Alert'].map((h) => (
            <span key={h} className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
              {h}
            </span>
          ))}
        </div>

        {/* table rows */}
        {MOCK_WORKFLOWS.map((row) => (
          <div
            key={row.name}
            className={`grid grid-cols-4 px-4 py-3 border-b border-slate-700/20 last:border-b-0 transition-colors ${
              row.status === 'late' ? 'bg-amber-500/5' : ''
            }`}
          >
            <span className="text-[12px] text-slate-200 font-medium truncate pr-2">{row.name}</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  row.status === 'healthy' ? 'bg-emerald-400 animate-pulse-dot' : 'bg-amber-400'
                }`}
              />
              <span
                className={`text-[12px] font-medium ${
                  row.status === 'healthy' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {row.status === 'healthy' ? 'Healthy' : 'Late'}
              </span>
            </div>
            <span className="text-[12px] text-slate-400">{row.lastPing}</span>
            <span
              className={`text-[12px] font-medium ${
                row.alert === '—' ? 'text-slate-700' : 'text-amber-400'
              }`}
            >
              {row.alert}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Header ───────────────────────────────────────────────────────────────────

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = ['Features', 'How it works', 'Pricing', 'FAQ']

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/60 bg-[#06090F]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">F</span>
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">FlowGuard</span>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-7">
          {links.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              {item}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <a
          href="/audit"
          className="hidden md:inline-flex px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          Book free audit
        </a>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-slate-400 hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800/60 bg-[#06090F] px-6 py-4 space-y-3">
          {links.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="block text-sm text-slate-400 hover:text-white transition-colors py-1"
              onClick={() => setMobileOpen(false)}
            >
              {item}
            </a>
          ))}
          <a
            href="/audit"
            className="block mt-4 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors text-center"
          >
            Book free audit
          </a>
        </div>
      )}
    </header>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-16 pb-20 md:pt-24 md:pb-28">
      {/* background gradients */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-br from-blue-950/25 via-transparent to-indigo-950/10 pointer-events-none"
      />
      <div
        aria-hidden
        className="absolute top-0 right-0 w-[700px] h-[700px] bg-blue-600/5 rounded-full blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-10 items-center">
          {/* Left: copy */}
          <div className="space-y-7">
            {/* eyebrow label */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              Uptime monitoring for client automations
            </div>

            {/* headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-5xl xl:text-[3.4rem] font-bold text-white leading-[1.1] tracking-tight">
              Know your automations broke{' '}
              <span className="text-gradient-blue">before your client does.</span>
            </h1>

            {/* sub */}
            <p className="text-lg text-slate-400 leading-relaxed max-w-lg">
              FlowGuard monitors Zapier, n8n, Make, and webhook workflows, then alerts you when a
              workflow stops running, runs late, sends bad payloads, or triggers duplicates.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/audit"
                className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-blue-500/30 text-center"
              >
                Book a free workflow audit
              </a>
              <a
                href="#pricing"
                className="px-6 py-3.5 rounded-xl border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white font-semibold text-sm transition-all text-center"
              >
                Monitor 5 workflows free
              </a>
            </div>

            {/* trust line */}
            <p className="text-sm text-slate-500">
              Built for automation consultants, no-code freelancers, and workflow agencies.
            </p>

            {/* platform badges */}
            <div className="flex flex-wrap gap-2">
              {PLATFORM_BADGES.map((b) => (
                <span
                  key={b.name}
                  className={`inline-flex items-center px-3 py-1.5 rounded-full border text-xs font-semibold ${b.color}`}
                >
                  {b.name}
                </span>
              ))}
            </div>
          </div>

          {/* Right: product mockup */}
          <div className="w-full max-w-xl mx-auto lg:mx-0 lg:max-w-none">
            <DashboardMockup />
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Problem Section ──────────────────────────────────────────────────────────

function ProblemSection() {
  return (
    <section className="px-6 py-20 border-y border-slate-800/50 bg-slate-900/20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
            Your workflows do not always fail loudly.
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Most automation failures happen silently. By the time anyone notices, the damage is already done.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {PAIN_CARDS.map(({ Icon, color, bg, border, title, body }) => (
            <div
              key={title}
              className={`rounded-2xl border ${border} ${bg} p-6 hover:scale-[1.01] transition-transform`}
            >
              <div className={`w-10 h-10 rounded-xl ${bg} border ${border} flex items-center justify-center mb-4`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── How It Works ─────────────────────────────────────────────────────────────

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="px-6 py-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
            Add one heartbeat URL. Get alerted when something breaks.
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Setup takes under 5 minutes per workflow. No rebuilds. No migrations.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-14">
          {HOW_IT_WORKS.map(({ step, Icon, title, body }) => (
            <div key={step} className="relative text-center">
              <div className="inline-flex flex-col items-center mb-5">
                <div className="w-12 h-12 rounded-full border-2 border-blue-500/40 bg-blue-500/10 flex items-center justify-center mb-2">
                  <Icon className="w-5 h-5 text-blue-400" />
                </div>
                <span className="text-xs font-bold text-blue-500/60 tracking-widest uppercase">Step {step}</span>
              </div>
              <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        {/* Code snippet */}
        <div className="rounded-2xl border border-slate-700/50 bg-[#0D1421] overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 bg-slate-800/40 border-b border-slate-700/40">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            </div>
            <span className="text-xs text-slate-500 ml-2 font-mono">
              HTTP Request step — add as the last step in your workflow
            </span>
          </div>
          <div className="px-6 py-5 font-mono text-sm space-y-3">
            <div>
              <span className="text-slate-500">URL</span>
              <span className="text-slate-600"> = </span>
              <span className="text-emerald-400">"https://flowguard.io/ping/your-monitor-id"</span>
            </div>
            <div>
              <span className="text-slate-500">Method</span>
              <span className="text-slate-600"> = </span>
              <span className="text-blue-400">GET</span>
            </div>
            <div className="border-t border-slate-800 pt-3 text-slate-600 text-xs">
              # Paste this as the final step. FlowGuard logs the ping and resets the interval timer.
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────

function FeaturesSection() {
  return (
    <section id="features" className="px-6 py-20 border-y border-slate-800/50 bg-slate-900/20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
            Simple monitoring for client-critical automations.
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Everything you need to know when something breaks. Nothing you don&apos;t.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-700/40 bg-[#0D1421] p-5 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-4 group-hover:border-blue-500/30 group-hover:bg-blue-500/10 transition-all">
                <Icon className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1.5">{title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Use Cases ────────────────────────────────────────────────────────────────

function UseCasesSection() {
  return (
    <section className="px-6 py-20">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
          Monitor the workflows that would hurt if they broke.
        </h2>
        <p className="text-slate-400 mb-10 max-w-xl mx-auto">
          If a client would call you at 11 pm asking where it went, it should have a FlowGuard monitor on it.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {USE_CASES.map((uc) => (
            <div
              key={uc}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-700/50 bg-slate-900/50 text-slate-300 text-sm hover:border-blue-500/30 hover:text-white transition-all cursor-default"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
              {uc}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Before / After ───────────────────────────────────────────────────────────

function BeforeAfterSection() {
  return (
    <section className="px-6 py-20 border-y border-slate-800/50 bg-slate-900/20">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">
            Stop being the last to know.
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            The difference between getting the call and making the call.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Before */}
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-7">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-7 h-7 rounded-full bg-red-500/15 border border-red-500/25 flex items-center justify-center">
                <X className="w-3.5 h-3.5 text-red-400" />
              </div>
              <span className="text-red-400 font-semibold text-xs uppercase tracking-widest">
                Without FlowGuard
              </span>
            </div>
            <ul className="space-y-3.5">
              {BEFORE.map((item) => (
                <CrossItem key={item} text={item} />
              ))}
            </ul>
          </div>

          {/* After */}
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-7">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <span className="text-emerald-400 font-semibold text-xs uppercase tracking-widest">
                With FlowGuard
              </span>
            </div>
            <ul className="space-y-3.5">
              {AFTER.map((item) => (
                <CheckItem key={item} text={item} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

function PricingSection() {
  return (
    <section id="pricing" className="px-6 py-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
            Start with your 5 most important workflows.
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Scale up as your client list grows. No per-seat pricing. No per-alert pricing.
          </p>
        </div>

        {/* Plan grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {PRICING.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border flex flex-col p-6 transition-all ${
                plan.highlight
                  ? 'border-blue-500/50 bg-blue-500/10 ring-1 ring-blue-500/20'
                  : 'border-slate-700/50 bg-[#0D1421] hover:border-slate-600'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg shadow-blue-600/30">
                    Most popular
                  </span>
                </div>
              )}

              <div className="mb-5">
                <div className="text-slate-400 text-sm mb-1">{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold text-white">{plan.price}</span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
                <div className="text-slate-500 text-xs">{plan.sub}</div>
              </div>

              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.features.map((f) => (
                  <CheckItem key={f} text={f} />
                ))}
              </ul>

              <a
                href="/audit"
                className={`block text-center py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  plan.highlight
                    ? 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-lg hover:shadow-blue-500/25'
                    : 'border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>

        {/* Done-for-you add-on */}
        <div className="rounded-2xl border border-slate-700/50 bg-[#0D1421] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="text-white font-semibold mb-1">Done-for-you setup — $199 one-time</div>
              <div className="text-slate-400 text-sm">
                We set up your first 5 monitors, configure alerts, verify everything is firing, and walk you
                through the dashboard.
              </div>
            </div>
          </div>
          <a
            href="/audit"
            className="flex-shrink-0 px-5 py-2.5 rounded-xl border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white text-sm font-semibold transition-all whitespace-nowrap"
          >
            Book a call
          </a>
        </div>

        <p className="text-center text-slate-600 text-sm mt-5">
          Early customers get hands-on setup and priority feature requests.
        </p>
      </div>
    </section>
  )
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null)

  return (
    <section id="faq" className="px-6 py-20 border-t border-slate-800/50 bg-slate-900/20">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Frequently asked questions
          </h2>
          <p className="text-slate-400">Everything you need to know before you start.</p>
        </div>

        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div
              key={faq.q}
              className="rounded-xl border border-slate-700/50 bg-[#0D1421] overflow-hidden"
            >
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left gap-4"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                aria-expanded={openIdx === i}
              >
                <span className="text-white font-medium text-sm">{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 flex-shrink-0 transition-transform duration-200 ${
                    openIdx === i ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-200 ${
                  openIdx === i ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <p className="px-5 pb-4 text-slate-400 text-sm leading-relaxed border-t border-slate-700/30 pt-3">
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Final CTA ────────────────────────────────────────────────────────────────

function FinalCTASection() {
  return (
    <section className="px-6 py-28">
      <div className="max-w-3xl mx-auto text-center">
        {/* glow orb */}
        <div
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none"
        />

        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            7-day free pilot — no credit card required
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-white mb-5 tracking-tight">
            Stop finding out from your clients.
          </h2>

          <p className="text-lg text-slate-400 mb-8 max-w-xl mx-auto leading-relaxed">
            Monitor 5 workflows free for 7 days and see whether FlowGuard catches missed runs before
            they become client problems.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/audit"
              className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base transition-all hover:shadow-xl hover:shadow-blue-500/25"
            >
              Book a free workflow audit
            </a>
            <a
              href="#pricing"
              className="px-8 py-4 rounded-xl border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white font-semibold text-base transition-all"
            >
              Start monitoring free
            </a>
          </div>

          <p className="text-slate-600 text-sm mt-6">
            Setup takes under 5 minutes. Add one URL to your first workflow and you&apos;re live.
          </p>
        </div>
      </div>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-slate-800/50 px-6 py-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">F</span>
          </div>
          <span className="text-slate-400 text-sm font-medium">FlowGuard</span>
          <span className="text-slate-700 text-sm">·</span>
          <span className="text-slate-600 text-xs">Uptime monitoring for client automations</span>
        </div>

        <div className="flex gap-5">
          {['Privacy', 'Terms', 'Contact'].map((link) => (
            <a key={link} href="#" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FlowGuardPage() {
  return (
    <div className="min-h-screen bg-[#06090F] text-white">
      <Header />
      <main>
        <Hero />
        <ProblemSection />
        <HowItWorksSection />
        <FeaturesSection />
        <UseCasesSection />
        <BeforeAfterSection />
        <PricingSection />
        <FAQSection />
        <FinalCTASection />
      </main>
      <Footer />
    </div>
  )
}
