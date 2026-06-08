'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { ArrowLeft, ChevronRight, Check, CheckCircle, Loader2 } from 'lucide-react'

// ─── Config ───────────────────────────────────────────────────────────────────

const GOOGLE_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbxFcHnzw3UOryb84BMzi5SKxWsjo0uVFNn5AWus7JNs_oYsFLPGqPfjJa2ff7StVAgT/exec'

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormData {
  name: string
  email: string
  role: string
  platforms: string[]
  workflowCount: string
  managementType: string
  criticalWorkflowTypes: string[]
  lastFailure: string
  howDiscovered: string
  currentMonitoring: string
  valueRating: number | null
  alertChannels: string[]
  openToPilot: string
  paymentIntent: string
  paymentReasons: string
  firstWorkflow: string
  wantsAuditCall: string
  contactMethod: string
}

type MultiKey = 'platforms' | 'criticalWorkflowTypes' | 'alertChannels'

interface Question {
  id: number
  type: 'text' | 'email' | 'single' | 'multi' | 'rating' | 'textarea'
  key: keyof FormData
  question: string
  options?: string[]
  placeholder?: string
  required?: boolean
  minLabel?: string
  maxLabel?: string
}

// ─── Questions ────────────────────────────────────────────────────────────────

const QUESTIONS: Question[] = [
  {
    id: 1,
    type: 'text',
    key: 'name',
    question: 'What is your name?',
    placeholder: 'Your full name',
    required: true,
  },
  {
    id: 2,
    type: 'email',
    key: 'email',
    question: 'What is your work email?',
    placeholder: 'you@company.com',
    required: true,
  },
  {
    id: 3,
    type: 'single',
    key: 'role',
    question: 'Which best describes you?',
    options: [
      'Automation consultant',
      'No-code freelancer',
      'Zapier expert',
      'n8n consultant',
      'Make.com specialist',
      'Automation agency owner',
      'Internal Ops / RevOps',
      'Other',
    ],
  },
  {
    id: 4,
    type: 'multi',
    key: 'platforms',
    question: 'Which automation platforms do you currently use?',
    options: ['Zapier', 'n8n', 'Make', 'Airtable automations', 'Custom scripts', 'Webhooks', 'Other'],
  },
  {
    id: 5,
    type: 'single',
    key: 'workflowCount',
    question: 'How many workflows or automations are you currently managing?',
    options: ['1–5', '6–20', '21–50', '51–100', '100+'],
  },
  {
    id: 6,
    type: 'single',
    key: 'managementType',
    question: 'Are you managing workflows for clients or only for your own business?',
    options: ['Mostly for clients', 'Mostly for my own business', 'Both', 'Not sure yet'],
  },
  {
    id: 7,
    type: 'multi',
    key: 'criticalWorkflowTypes',
    question: 'What type of workflows would hurt the most if they silently failed?',
    options: [
      'Lead form to CRM',
      'Payment to invoice',
      'New customer onboarding',
      'Failed payment notification',
      'Support ticket routing',
      'Booking to calendar',
      'Order fulfillment',
      'Internal reporting',
      'Email/SMS notifications',
      'Other',
    ],
  },
  {
    id: 8,
    type: 'single',
    key: 'lastFailure',
    question: 'When was the last time one of your workflows failed or stopped running unexpectedly?',
    options: [
      'This week',
      'This month',
      'In the last 3 months',
      'More than 3 months ago',
      "I'm not sure",
      'It has never happened',
    ],
  },
  {
    id: 9,
    type: 'single',
    key: 'howDiscovered',
    question: 'How did you find out about the failure?',
    options: [
      'The client told me',
      'A team member noticed',
      'I checked manually',
      'The platform sent an error notification',
      'I only discovered it much later',
      'I have not experienced this yet',
    ],
  },
  {
    id: 10,
    type: 'single',
    key: 'currentMonitoring',
    question: 'How are you currently monitoring your workflows?',
    options: [
      'I manually check run history',
      'Native Zapier/n8n/Make notifications',
      'Custom scripts',
      'Uptime monitoring tool',
      'Client tells me when something breaks',
      "I don't currently monitor them",
      'Other',
    ],
  },
  {
    id: 11,
    type: 'rating',
    key: 'valueRating',
    question:
      'If FlowGuard could alert you before your client notices a workflow failure, how valuable would that be?',
    minLabel: '1 = Not valuable',
    maxLabel: '10 = Extremely valuable',
  },
  {
    id: 12,
    type: 'multi',
    key: 'alertChannels',
    question: 'Which alert channel would you prefer?',
    options: ['Email', 'Slack', 'Discord', 'SMS', 'WhatsApp', 'Other'],
  },
  {
    id: 13,
    type: 'single',
    key: 'openToPilot',
    question: 'Would you be open to testing FlowGuard for 7 days with up to 5 workflows?',
    options: ['Yes, I want to test it', 'Maybe, I want to learn more first', 'Not right now'],
  },
  {
    id: 14,
    type: 'single',
    key: 'paymentIntent',
    question: 'If the pilot works well, would you consider paying for workflow monitoring?',
    options: [
      'Yes, around $19/month',
      'Yes, around $49/month',
      'Yes, around $149/month for agency use',
      'Maybe, depending on features',
      'No',
    ],
  },
  {
    id: 15,
    type: 'textarea',
    key: 'paymentReasons',
    question: 'What would FlowGuard need to do for you to pay for it?',
    placeholder: 'Share any features or requirements that would make this a must-have for you...',
    required: false,
  },
  {
    id: 16,
    type: 'textarea',
    key: 'firstWorkflow',
    question: 'Please share one workflow you would want us to monitor first.',
    placeholder: 'Example: Webflow form → Zapier → HubSpot → Slack notification',
    required: false,
  },
  {
    id: 17,
    type: 'single',
    key: 'wantsAuditCall',
    question: 'Would you like a free 15-minute workflow audit call?',
    options: ['Yes', 'No', 'Maybe later'],
  },
  {
    id: 18,
    type: 'text',
    key: 'contactMethod',
    question: 'Please share your LinkedIn profile or preferred contact method.',
    placeholder: 'linkedin.com/in/yourname or @handle',
    required: false,
  },
]

const TOTAL = QUESTIONS.length

const INITIAL_DATA: FormData = {
  name: '',
  email: '',
  role: '',
  platforms: [],
  workflowCount: '',
  managementType: '',
  criticalWorkflowTypes: [],
  lastFailure: '',
  howDiscovered: '',
  currentMonitoring: '',
  valueRating: null,
  alertChannels: [],
  openToPilot: '',
  paymentIntent: '',
  paymentReasons: '',
  firstWorkflow: '',
  wantsAuditCall: '',
  contactMethod: '',
}

// ─── Logo ─────────────────────────────────────────────────────────────────────

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
        <span className="text-white text-[13px] font-bold leading-none">F</span>
      </div>
      <span className="text-white font-semibold text-base tracking-tight">FlowGuard</span>
    </div>
  )
}

// ─── OptionCard ───────────────────────────────────────────────────────────────

function OptionCard({
  label,
  index,
  selected,
  onClick,
  multi = false,
}: {
  label: string
  index: number
  selected: boolean
  onClick: () => void
  multi?: boolean
}) {
  const letter = String.fromCharCode(65 + index)
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-center gap-3 group
        ${
          selected
            ? 'border-blue-500 bg-blue-500/15 text-white ring-1 ring-blue-500/20'
            : 'border-slate-700/50 bg-[#0D1421] text-slate-300 hover:border-slate-600 hover:bg-slate-800/30 hover:text-white'
        }`}
    >
      <span
        className={`w-6 h-6 flex-shrink-0 flex items-center justify-center text-[11px] font-bold border-2 transition-all
          ${multi ? 'rounded-[4px]' : 'rounded-full'}
          ${
            selected
              ? 'border-blue-500 bg-blue-500 text-white'
              : 'border-slate-600 text-slate-500 group-hover:border-slate-400 group-hover:text-slate-300'
          }`}
      >
        {selected && multi ? <Check className="w-3 h-3" /> : letter}
      </span>
      <span className="text-sm font-medium leading-snug">{label}</span>
    </button>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AuditPage() {
  // 0 = intro, 1–18 = questions, 19 = success
  const [step, setStep] = useState(0)
  const [visible, setVisible] = useState(true)
  const [data, setData] = useState<FormData>(INITIAL_DATA)
  const [fieldError, setFieldError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const q = step >= 1 && step <= TOTAL ? QUESTIONS[step - 1] : null

  // Focus text/email/textarea inputs when a new question becomes visible
  useEffect(() => {
    if (!visible || !q) return
    const timer = setTimeout(() => {
      if (q.type === 'text' || q.type === 'email') inputRef.current?.focus()
      if (q.type === 'textarea') textareaRef.current?.focus()
    }, 80)
    return () => clearTimeout(timer)
  }, [step, visible, q])

  // Animate between steps
  const goTo = useCallback((next: number) => {
    setVisible(false)
    setFieldError('')
    setSubmitError('')
    setTimeout(() => {
      setStep(next)
      setVisible(true)
    }, 220)
  }, [])

  const patch = (key: keyof FormData, value: FormData[keyof FormData]) =>
    setData((prev) => ({ ...prev, [key]: value }))

  const toggleMulti = (key: MultiKey, val: string) =>
    setData((prev) => {
      const arr = prev[key] as string[]
      return { ...prev, [key]: arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val] }
    })

  // Select a single-choice option and auto-advance
  const pickSingle = (key: keyof FormData, val: string) => {
    const updated = { ...data, [key]: val }
    setData(updated)
    setTimeout(() => {
      if (step >= TOTAL) submitForm(updated)
      else goTo(step + 1)
    }, 360)
  }

  // Select a rating and auto-advance
  const pickRating = (val: number) => {
    const updated = { ...data, valueRating: val }
    setData(updated)
    setTimeout(() => goTo(step + 1), 360)
  }

  // Validate required fields before advancing
  const validate = (): boolean => {
    if (!q || q.required !== true) return true
    const val = data[q.key]

    if (q.type === 'text') {
      if (!String(val).trim()) {
        setFieldError('Please enter your name.')
        return false
      }
    }
    if (q.type === 'email') {
      const v = String(val).trim()
      if (!v) {
        setFieldError('Please enter your email address.')
        return false
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        setFieldError('Please enter a valid email address.')
        return false
      }
    }
    return true
  }

  const goNext = () => {
    if (!validate()) return
    if (step >= TOTAL) submitForm(data)
    else goTo(step + 1)
  }

  const goBack = () => {
    if (step <= 1) goTo(0)
    else goTo(step - 1)
  }

  // POST form data to Google Sheets webhook
  const submitForm = async (payload: FormData) => {
    setSubmitting(true)
    setSubmitError('')

    const body = {
      name: payload.name,
      email: payload.email,
      role: payload.role,
      platforms: payload.platforms.join(', '),
      workflowCount: payload.workflowCount,
      managementType: payload.managementType,
      criticalWorkflowTypes: payload.criticalWorkflowTypes.join(', '),
      lastFailure: payload.lastFailure,
      howDiscovered: payload.howDiscovered,
      currentMonitoring: payload.currentMonitoring,
      valueRating: payload.valueRating,
      alertChannels: payload.alertChannels.join(', '),
      openToPilot: payload.openToPilot,
      paymentIntent: payload.paymentIntent,
      paymentReasons: payload.paymentReasons,
      firstWorkflow: payload.firstWorkflow,
      wantsAuditCall: payload.wantsAuditCall,
      contactMethod: payload.contactMethod,
      createdAt: new Date().toISOString(),
      source: 'FlowGuard landing page form',
    }

    try {
      // Google Apps Script doesn't handle CORS preflight, so we use no-cors + text/plain
      // to avoid an OPTIONS preflight. The JSON body is still received and parsed by GAS.
      await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(body),
      })
      goTo(TOTAL + 1)
    } catch {
      setSubmitError('Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  // Render the answer input for the current question type
  const renderAnswer = () => {
    if (!q) return null
    const val = data[q.key]

    if (q.type === 'text' || q.type === 'email') {
      return (
        <div className="space-y-3">
          <input
            ref={inputRef}
            type={q.type === 'email' ? 'email' : 'text'}
            value={String(val)}
            onChange={(e) => {
              patch(q.key, e.target.value)
              if (fieldError) setFieldError('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') goNext()
            }}
            placeholder={q.placeholder ?? ''}
            autoComplete={q.type === 'email' ? 'email' : 'name'}
            className="w-full bg-transparent border-b-2 border-slate-700 focus:border-blue-500 text-white text-xl md:text-2xl py-3 outline-none placeholder:text-slate-700 transition-colors duration-200"
          />
          <p className="text-slate-700 text-xs">
            press{' '}
            <kbd className="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700/80 text-slate-500 text-[10px] font-mono">
              Enter ↵
            </kbd>
          </p>
        </div>
      )
    }

    if (q.type === 'textarea') {
      return (
        <textarea
          ref={textareaRef}
          value={String(val)}
          onChange={(e) => patch(q.key, e.target.value)}
          placeholder={q.placeholder ?? ''}
          rows={4}
          className="w-full bg-[#0D1421] border border-slate-700/60 focus:border-blue-500/60 rounded-xl text-white text-base p-4 outline-none placeholder:text-slate-700 transition-colors duration-200 resize-none"
        />
      )
    }

    if (q.type === 'single') {
      return (
        <div className="space-y-2">
          {q.options!.map((opt, i) => (
            <OptionCard
              key={opt}
              label={opt}
              index={i}
              selected={val === opt}
              onClick={() => pickSingle(q.key, opt)}
            />
          ))}
        </div>
      )
    }

    if (q.type === 'multi') {
      const arr = val as string[]
      return (
        <div className="space-y-2">
          {q.options!.map((opt, i) => (
            <OptionCard
              key={opt}
              label={opt}
              index={i}
              selected={arr.includes(opt)}
              onClick={() => toggleMulti(q.key as MultiKey, opt)}
              multi
            />
          ))}
        </div>
      )
    }

    if (q.type === 'rating') {
      const rating = val as number | null
      return (
        <div className="space-y-5">
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => pickRating(n)}
                className={`w-12 h-12 rounded-xl border text-sm font-semibold transition-all duration-150
                  ${
                    rating === n
                      ? 'border-blue-500 bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                      : 'border-slate-700 bg-[#0D1421] text-slate-400 hover:border-blue-500/50 hover:text-white hover:bg-blue-500/10'
                  }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-slate-600">
            <span>{q.minLabel}</span>
            <span>{q.maxLabel}</span>
          </div>
        </div>
      )
    }

    return null
  }

  // ─── Intro Screen ──────────────────────────────────────────────────────────

  if (step === 0) {
    return (
      <div className="min-h-screen bg-[#06090F] flex flex-col overflow-hidden">
        {/* Background gradients matching main landing page */}
        <div
          aria-hidden
          className="fixed inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-indigo-950/10 pointer-events-none"
        />
        <div
          aria-hidden
          className="fixed top-0 right-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-3xl pointer-events-none"
        />

        <div
          className={`relative flex-1 flex flex-col items-center justify-center px-6 py-20 text-center transition-all duration-300 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          <div className="mb-12">
            <Logo />
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold mb-7">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Free Workflow Audit
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight mb-5 max-w-2xl">
            Find out which client workflows are at risk of silent failure.
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-lg mb-10">
            Answer a few quick questions. If you&apos;re a fit, we&apos;ll help you monitor up to 5
            critical Zapier, n8n, Make, or webhook workflows free for 7 days.
          </p>

          <button
            onClick={() => goTo(1)}
            className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base transition-all hover:shadow-xl hover:shadow-blue-500/25"
          >
            Start audit
            <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <p className="text-slate-600 text-sm mt-5">Takes about 3 minutes &middot; {TOTAL} questions</p>
        </div>
      </div>
    )
  }

  // ─── Success Screen ────────────────────────────────────────────────────────

  if (step > TOTAL) {
    return (
      <div className="min-h-screen bg-[#06090F] flex flex-col">
        <div
          className={`flex-1 flex flex-col items-center justify-center px-6 py-20 text-center transition-all duration-300 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          {/* Success icon */}
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/25 flex items-center justify-center mb-8">
            <CheckCircle className="w-9 h-9 text-emerald-400" />
          </div>

          <div className="mb-8">
            <Logo />
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4 max-w-xl">
            Thanks — your audit request has been submitted.
          </h1>

          <p className="text-slate-400 text-base max-w-md mb-10 leading-relaxed">
            We&apos;ll review your workflow setup and reach out if you&apos;re a good fit for the free
            7-day pilot.
          </p>

          <a
            href="/"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white font-semibold text-sm transition-all"
          >
            Back to homepage
          </a>
        </div>
      </div>
    )
  }

  // ─── Question Screen ───────────────────────────────────────────────────────

  const progress = Math.round((step / TOTAL) * 100)
  const isLast = step === TOTAL
  const showNextButton =
    q?.type === 'text' || q?.type === 'email' || q?.type === 'textarea' || q?.type === 'multi'
  const selectedCount = q?.type === 'multi' ? (data[q.key] as string[]).length : 0

  let requiredBadge: string | null = null
  if (q?.required === true) requiredBadge = 'Required'
  else if (q?.required === false) requiredBadge = 'Optional'

  return (
    <div className="min-h-screen bg-[#06090F] flex flex-col">
      {/* Progress bar */}
      <div className="h-[3px] bg-slate-800/70 flex-shrink-0">
        <div
          className="h-full bg-blue-500 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Top navigation */}
      <header className="flex items-center justify-between px-5 sm:px-8 h-14 border-b border-slate-800/50 flex-shrink-0">
        <button
          onClick={goBack}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 transition-colors text-sm font-medium"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back</span>
        </button>

        <Logo />

        <span className="text-slate-600 text-xs tabular-nums font-medium">
          {step}&thinsp;/&thinsp;{TOTAL}
        </span>
      </header>

      {/* Question area */}
      <main className="flex-1 flex flex-col items-center justify-start md:justify-center overflow-y-auto px-5 sm:px-8 py-10 md:py-16">
        <div
          className={`w-full max-w-2xl transition-all duration-200 ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          {/* Question number + required badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-blue-500 font-bold text-sm tabular-nums">
              {String(step).padStart(2, '0')}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-blue-500/50" aria-hidden />
            {requiredBadge && (
              <span
                className={`text-xs font-medium ${
                  requiredBadge === 'Required' ? 'text-slate-600' : 'text-slate-700'
                }`}
              >
                {requiredBadge}
              </span>
            )}
          </div>

          {/* Question text */}
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-7 leading-snug tracking-tight">
            {q?.question}
          </h2>

          {/* Answer input */}
          {renderAnswer()}

          {/* Field validation error */}
          {fieldError && (
            <p className="mt-4 text-red-400 text-sm" role="alert">
              {fieldError}
            </p>
          )}

          {/* Next / Submit button — shown for text, email, textarea, multi */}
          {showNextButton && (
            <div className="mt-7 flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={goNext}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-blue-500/20"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : isLast ? (
                  'Submit'
                ) : (
                  <>
                    {q?.type === 'multi' && selectedCount > 0
                      ? `OK · ${selectedCount} selected`
                      : 'OK'}
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Skip option for optional multi-select with no selection */}
              {q?.type === 'multi' && selectedCount === 0 && q.required !== true && !isLast && (
                <button
                  type="button"
                  onClick={() => goTo(step + 1)}
                  className="text-slate-600 hover:text-slate-400 text-sm transition-colors"
                >
                  Skip
                </button>
              )}
            </div>
          )}

          {/* Submission error */}
          {submitError && (
            <p className="mt-3 text-red-400 text-sm" role="alert">
              {submitError}
            </p>
          )}
        </div>
      </main>
    </div>
  )
}
