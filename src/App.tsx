import { lazy, Suspense, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Globe,
  Loader2,
  Mail,
  Menu,
  MessageCircle,
  MessageSquarePlus,
  Send,
  Star,
  User,
  X,
} from 'lucide-react'
import { GithubIcon, InstagramIcon, LinkedinIcon, WhatsappIcon, XIcon, YoutubeIcon } from './components/BrandIcons'
import { LanguageProvider, useLanguage } from './i18n/LanguageContext'
import { BN_COPY, getBnProjectTranslation } from './i18n/translations'
import { renderPortfolioIcon } from './lib/icons'
import {
  DEFAULT_PORTFOLIO_DATA,
  fetchPortfolioData,
  submitLead,
  submitPublicReview,
  trackAnalyticsEvent,
  type AboutContent,
  type CustomSection,
  type FooterContent,
  type HeroContent,
  type PortfolioData,
  type ProcessContent,
  type ProjectItem,
  type ReviewsContent,
  type SeoSettingsContent,
  type ServicesContent,
  type SiteMetaContent,
  type SocialLinkItem,
  type StackContent,
  type WorkMetaContent,
} from './lib/portfolio'

const AdminPage = lazy(() => import('./components/AdminPage'))

const container = 'mx-auto w-full max-w-[1188px] px-5 md:px-6'

function isAdminPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return normalized === '/admin'
}

/* ----------------------------- helpers ----------------------------- */

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SectionHeading({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  return (
    <Reveal className="mx-auto max-w-[640px] text-center">
      {eyebrow && <p className="mb-3 font-mono text-xs tracking-[0.12em] text-brand uppercase">{eyebrow}</p>}
      <h2 className="text-[32px] leading-[1.1] md:text-[40px]">{title}</h2>
      {subtitle && <p className="mt-4 text-base text-body md:text-lg">{subtitle}</p>}
    </Reveal>
  )
}

function PillTabs<T extends string>({
  tabs,
  active,
  onChange,
  layoutId,
  renderLabel,
}: {
  tabs: readonly T[]
  active: T
  onChange: (t: T) => void
  layoutId: string
  renderLabel?: (t: T) => string
}) {
  return (
    <div className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-full border border-line bg-white p-1 shadow-[0_1px_2px_rgba(17,22,20,0.04)]">
      {tabs.map((t) => {
        const isActive = t === active
        return (
          <button
            key={t}
            type="button"
            onClick={() => onChange(t)}
            aria-pressed={isActive}
            className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors md:px-5 ${
              isActive ? 'text-white' : 'text-body hover:text-ink'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative whitespace-nowrap">{renderLabel ? renderLabel(t) : t}</span>
          </button>
        )
      })}
    </div>
  )
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-line bg-paper px-2.5 py-1 font-mono text-[11px] text-body">{children}</span>
  )
}

const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-ink">{children}</strong>

function renderWithHighlight(text: string, highlight?: string): ReactNode {
  if (!highlight) return text
  const index = text.indexOf(highlight)
  if (index === -1) return text
  const before = text.slice(0, index)
  const after = text.slice(index + highlight.length)
  return (
    <>
      {before}
      <B>{highlight}</B>
      {after}
    </>
  )
}

/* ------------------------------ navbar ----------------------------- */

const NAV_LINKS = [
  { label: 'Work', id: 'work' },
  { label: 'Stack', id: 'stack' },
  { label: 'Process', id: 'process' },
  { label: 'Services', id: 'services' },
  { label: 'About', id: 'about' },
]

function Monogram({ letter = 'S' }: { letter?: string }) {
  const [imgFailed, setImgFailed] = useState(false)
  if (imgFailed) {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink font-display text-[17px] font-extrabold tracking-[-0.04em] text-white">
        {letter}
      </span>
    )
  }
  return (
    <img
      src="/logo.png"
      alt=""
      aria-hidden="true"
      onError={() => setImgFailed(true)}
      className="h-9 w-9 shrink-0 rounded-[10px] object-contain"
    />
  )
}

function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage()
  return (
    <div
      role="group"
      aria-label="Language switch"
      className={`inline-flex shrink-0 items-center rounded-full border border-line bg-paper p-0.5 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`rounded-full font-medium transition-colors ${compact ? 'px-2 py-1' : 'px-2.5 py-1'} ${
          lang === 'en' ? 'bg-ink text-white' : 'text-muted hover:text-ink'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('bn')}
        aria-pressed={lang === 'bn'}
        className={`rounded-full font-medium transition-colors ${compact ? 'px-2 py-1' : 'px-2.5 py-1'} ${
          lang === 'bn' ? 'bg-ink text-white' : 'text-muted hover:text-ink'
        }`}
      >
        বাং
      </button>
    </div>
  )
}

function Navbar({
  siteMeta,
  bookingUrl,
  ctaText,
  mobileCtaText,
}: {
  siteMeta: SiteMetaContent
  bookingUrl: string
  ctaText: string
  mobileCtaText: string
}) {
  const { isBn } = useLanguage()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')

  const brandName = isBn ? BN_COPY.navbar.brandName : siteMeta.brandName
  const navCta = isBn ? BN_COPY.navbar.ctaText : ctaText
  const mobileCta = isBn ? BN_COPY.navbar.mobileCtaText : mobileCtaText

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const els = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || open ? 'border-b border-line/70 bg-white/85 backdrop-blur-md' : 'border-b border-transparent bg-white'
      }`}
    >
      <nav className={`${container} flex h-[80px] items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]`}>
        <a href="#top" className="flex items-center gap-2.5" aria-label={`${brandName} home`}>
          <Monogram letter={siteMeta.monogram} />
          <span className="font-display text-lg font-bold tracking-[-0.03em] whitespace-nowrap text-ink sm:text-xl">
            {brandName}
          </span>
        </a>

        <ul className="hidden items-center gap-1 rounded-full border border-line bg-white px-5 py-2.5 shadow-sm lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap transition-colors ${
                  active === l.id ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {isBn ? (BN_COPY.navbar.links[l.id] ?? l.label) : l.label}
                {active === l.id && <span className="ml-1.5 inline-block h-1 w-1 -translate-y-0.5 rounded-full bg-brand" />}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center justify-end gap-2.5 lg:flex">
          <LanguageToggle />
          <a
            href={bookingUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackAnalyticsEvent('cta_click', 'Navbar: Book a Call')}
            className="group inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-brand"
          >
            {navCta}
            <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden lg:hidden"
          >
            <div className={`${container} pb-6`}>
              <ul className="flex flex-col border-t border-line pt-2">
                {NAV_LINKS.map((l) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-line py-4 font-display text-lg font-semibold tracking-[-0.02em] text-ink"
                    >
                      {isBn ? (BN_COPY.navbar.links[l.id] ?? l.label) : l.label}
                      <ArrowUpRight size={18} className="text-muted" />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-muted">{isBn ? 'ভাষা / Language' : 'Language'}</span>
                <LanguageToggle />
              </div>
              <a
                href={bookingUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackAnalyticsEvent('cta_click', 'Mobile Menu: Book a Call')}
                className="mt-4 flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white"
              >
                <Calendar size={16} />
                {mobileCta}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ------------------------------- hero ------------------------------ */

function Hero({ hero, seoSettings, bookingUrl }: { hero: HeroContent; seoSettings: SeoSettingsContent; bookingUrl: string }) {
  const { isBn } = useLanguage()
  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
  }
  const primaryHref = hero.bookingUrl || bookingUrl
  const pillText = isBn ? BN_COPY.hero.badge : seoSettings.availabilityText.trim() || hero.eyebrow
  const headline = isBn ? BN_COPY.hero.headline : hero.headline
  const subtitle = isBn ? BN_COPY.hero.subtitle : hero.subtitle
  const subtitleHighlight = isBn ? BN_COPY.hero.subtitleHighlight : hero.subtitleHighlight
  const primaryCtaText = isBn ? BN_COPY.hero.primaryCta : hero.primaryCtaText
  const secondaryCtaText = isBn ? BN_COPY.hero.secondaryCta : hero.secondaryCtaText
  const locationText = isBn ? BN_COPY.hero.locationText : hero.locationText

  return (
    <section id="top" className="bg-white py-24 md:py-32">
      <motion.div
        className={`${container} flex flex-col items-center text-center`}
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      >
        <motion.span
          variants={item}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.04em] md:text-xs ${
            seoSettings.availableForWork ? 'bg-brand-tint text-brand-deep' : 'border border-line bg-paper text-muted'
          }`}
        >
          <span className="relative flex h-2 w-2">
            {seoSettings.availableForWork && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-50" />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                seoSettings.availableForWork ? 'bg-brand' : 'bg-muted/60'
              }`}
            />
          </span>
          {pillText}
        </motion.span>

        <motion.h1
          variants={item}
          className={`mt-8 max-w-[840px] text-[34px] md:text-[52px] lg:text-[62px] ${
            isBn ? 'leading-[1.35] lg:leading-[1.28]' : 'leading-[1.08] lg:leading-[1.04]'
          }`}
        >
          {headline}
        </motion.h1>

        <motion.p variants={item} className="mt-6 max-w-[640px] text-base text-body md:text-lg">
          {renderWithHighlight(subtitle, subtitleHighlight)}
        </motion.p>

        <motion.div variants={item} className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <a
            href={primaryHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackAnalyticsEvent('cta_click', 'Hero: Book a 15-Min Call')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-brand sm:w-auto"
          >
            <Calendar size={17} />
            {primaryCtaText}
          </a>
          <a
            href={hero.secondaryCtaUrl}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-7 py-3.5 text-[15px] font-medium text-ink transition-colors hover:border-ink/25 hover:bg-paper sm:w-auto"
          >
            {secondaryCtaText}
          </a>
        </motion.div>

        <motion.p variants={item} className="mt-8 font-mono text-xs text-muted">
          {locationText}
        </motion.p>
      </motion.div>
    </section>
  )
}

/* ------------------------------- work ------------------------------ */

function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-line bg-white px-3.5 py-2.5">
      <div className="flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-[#E2E0DA]" />
        <span className="h-2 w-2 rounded-full bg-[#E2E0DA]" />
        <span className="h-2 w-2 rounded-full bg-[#E2E0DA]" />
      </div>
      <div className="mx-auto rounded-md bg-paper px-6 py-0.5 font-mono text-[10px] text-muted">{url}</div>
      <div className="w-[38px]" />
    </div>
  )
}

function Bar({ w, className = '' }: { w: string; className?: string }) {
  return <span className={`block h-1.5 rounded-full bg-[#E7E5E0] ${className}`} style={{ width: w }} />
}

function TrueMarginPreview() {
  return (
    <div className="absolute inset-0 flex flex-col">
      <BrowserBar url="truemarginhub.store" />
      <div className="flex flex-1 gap-3 bg-paper p-3.5">
        <div className="hidden w-[22%] flex-col gap-2.5 rounded-lg border border-line bg-white p-3 sm:flex">
          <span className="mb-1 block h-2.5 w-2.5 rounded-[4px] bg-ink" />
          <Bar w="80%" className="bg-ink/15" />
          <Bar w="62%" />
          <Bar w="70%" />
          <Bar w="54%" />
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-lg border border-line bg-white p-2.5">
                <Bar w="50%" />
                <span className={`mt-2.5 block h-3 rounded-full ${i === 0 ? 'w-[70%] bg-brand/70' : 'w-[60%] bg-ink/15'}`} />
              </div>
            ))}
          </div>
          <div className="flex flex-1 flex-col gap-2 rounded-lg border border-line bg-white p-3">
            {['88%', '74%', '81%', '66%'].map((w, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6D3CC]" />
                <Bar w={w} />
                <span className={`ml-auto h-1.5 w-8 shrink-0 rounded-full ${i % 2 ? 'bg-ink/15' : 'bg-brand/50'}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function AgencyPreview() {
  return (
    <div className="absolute inset-0 bg-paper p-4 sm:p-5">
      <div className="absolute top-4 right-[22%] bottom-0 left-4 flex flex-col overflow-hidden rounded-t-xl border border-b-0 border-line bg-white sm:top-5 sm:left-5">
        <BrowserBar url="client-agency.com" />
        <div className="flex flex-1 flex-col justify-center gap-2.5 px-6">
          <span className="block h-3 w-[72%] rounded-full bg-ink/80" />
          <span className="block h-3 w-[54%] rounded-full bg-ink/80" />
          <Bar w="62%" className="mt-1.5" />
          <Bar w="48%" />
          <div className="mt-3 flex gap-2">
            <span className="h-5 w-16 rounded-full bg-ink" />
            <span className="h-5 w-14 rounded-full border border-line" />
          </div>
        </div>
      </div>
      <div className="absolute right-4 bottom-0 flex h-[82%] w-[24%] min-w-[78px] flex-col gap-2 rounded-t-[18px] border-[3px] border-b-0 border-ink bg-white px-2.5 pt-4 sm:right-5">
        <span className="mx-auto mb-1.5 block h-1 w-6 rounded-full bg-[#E2E0DA]" />
        <span className="block h-2 w-[85%] rounded-full bg-ink/80" />
        <span className="block h-2 w-[65%] rounded-full bg-ink/80" />
        <Bar w="80%" className="mt-1 h-1" />
        <Bar w="60%" className="h-1" />
        <span className="mt-2 block h-4 w-full rounded-full bg-ink" />
      </div>
    </div>
  )
}

function formatHostLabel(liveUrl?: string, fallbackTitle?: string): string {
  if (liveUrl) {
    try {
      return new URL(liveUrl).hostname.replace(/^www\./, '')
    } catch {
      return liveUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
    }
  }
  return (fallbackTitle || 'project-preview.app')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function GenericProjectPreview({ url, title }: { url?: string; title: string }) {
  return (
    <div className="absolute inset-0 flex flex-col">
      <BrowserBar url={formatHostLabel(url, title)} />
      <div className="flex flex-1 flex-col gap-3 bg-paper p-4">
        <div className="rounded-lg border border-line bg-white p-3.5">
          <Bar w="44%" className="bg-ink/20" />
          <Bar w="78%" className="mt-2.5" />
          <Bar w="62%" className="mt-2" />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-3">
          <div className="rounded-lg border border-line bg-white p-3">
            <Bar w="52%" className="bg-brand/50" />
            <Bar w="80%" className="mt-2.5" />
          </div>
          <div className="rounded-lg border border-line bg-white p-3">
            <Bar w="46%" className="bg-ink/15" />
            <Bar w="74%" className="mt-2.5" />
          </div>
        </div>
      </div>
    </div>
  )
}

function PharmaKhataPreview() {
  return (
    <div className="absolute inset-0 flex flex-col bg-paper">
      <BrowserBar url="pharmakhata.app" />
      <div className="grid flex-1 grid-cols-12 gap-3 p-4">
        <div className="col-span-4 flex flex-col gap-2 rounded-lg border border-line bg-white p-3">
          <span className="inline-flex h-5 w-14 items-center justify-center rounded-full bg-brand-tint font-mono text-[9px] text-brand-deep">
            EN / BN
          </span>
          <Bar w="80%" className="mt-1" />
          <Bar w="62%" />
          <Bar w="70%" />
          <span className="mt-auto h-5 w-full rounded-full bg-brand/85" />
        </div>
        <div className="col-span-8 flex flex-col gap-2.5">
          <div className="grid grid-cols-3 gap-2">
            {['bg-brand/70', 'bg-ink/20', 'bg-brand/40'].map((tone, i) => (
              <div key={i} className="rounded-lg border border-line bg-white p-2.5">
                <Bar w="55%" />
                <span className={`mt-2 block h-2.5 w-3/4 rounded-full ${tone}`} />
              </div>
            ))}
          </div>
          <div className="flex flex-1 flex-col justify-center gap-2 rounded-lg border border-line bg-white p-3">
            {['84%', '68%', '76%'].map((w, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-brand/60" />
                <Bar w={w} />
                <span className="ml-auto h-2 w-10 rounded-full bg-paper" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

type WorkflowNodeSpec = {
  headerLabel: string
  nodes: [
    { kind: string; title: string; meta: string },
    { kind: string; title: string; meta: string },
    { kind: string; title: string; meta: string },
  ]
  footerMeta: string
}

const WORKFLOW_PREVIEWS: Record<string, WorkflowNodeSpec> = {
  'ai-shopkeeper': {
    headerLabel: 'WORKFLOW · N8N + META GRAPH',
    nodes: [
      { kind: '01 TRIGGER', title: 'Messenger', meta: 'Text + Image' },
      { kind: '02 AI STEP', title: 'AI Vision', meta: 'SKU & Price' },
      { kind: '03 OUTPUT', title: 'Google Sheets', meta: 'Order Row' },
    ],
    footerMeta: 'Reply latency < 5s · EN / BN',
  },
  'ai-rag-support': {
    headerLabel: 'RAG AGENT · PGVECTOR + LLM',
    nodes: [
      { kind: '01 TRIGGER', title: 'User Query', meta: 'FAQ / Scope' },
      { kind: '02 RETRIEVE', title: 'pgvector RAG', meta: 'Grounded AI' },
      { kind: '03 OUTPUT', title: 'Cal.com + CRM', meta: 'Booked Call' },
    ],
    footerMeta: 'Zero hallucination · Auto-qualify',
  },
  'ai-invoice-reconciliation': {
    headerLabel: 'PIPELINE · STRUCTURED PARSER',
    nodes: [
      { kind: '01 INPUT', title: 'PDF / CSV', meta: 'Bills & Payouts' },
      { kind: '02 PARSER', title: 'JSON Schema', meta: 'Tax & Category' },
      { kind: '03 LEDGER', title: 'Accounting Sync', meta: 'COGS & Ops' },
    ],
    footerMeta: 'Duplicate guard · Audit-ready',
  },
}

function WorkflowDiagramPreview({ spec }: { spec: WorkflowNodeSpec }) {
  return (
    <div
      className="absolute inset-0 flex flex-col justify-between bg-[#F4F3EE] p-3.5 sm:p-4"
      style={{
        backgroundImage: 'radial-gradient(rgba(17, 22, 20, 0.08) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9.5px] tracking-[0.08em] text-muted uppercase">{spec.headerLabel}</span>
        <span className="inline-flex items-center gap-1 rounded-full border border-brand/20 bg-white px-2 py-0.5 font-mono text-[9px] text-brand-deep">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          active
        </span>
      </div>

      <div className="grid grid-cols-3 items-center gap-2">
        {spec.nodes.map((node, i) => {
          const isMiddle = i === 1
          return (
            <div
              key={node.kind}
              className={`relative flex flex-col justify-between rounded-xl border p-2.5 shadow-[0_1px_2px_rgba(17,22,20,0.05)] ${
                isMiddle ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
              }`}
            >
              <span
                className={`font-mono text-[8.5px] tracking-[0.06em] uppercase ${
                  isMiddle ? 'text-brand' : 'text-muted'
                }`}
              >
                {node.kind}
              </span>
              <span className="mt-1.5 truncate font-display text-[11px] leading-tight font-bold tracking-[-0.01em] sm:text-xs">
                {node.title}
              </span>
              <span className={`mt-1 truncate font-mono text-[9px] ${isMiddle ? 'text-white/70' : 'text-muted'}`}>
                {node.meta}
              </span>
              {i < 2 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-2.5 z-10 flex h-3 w-3 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white font-mono text-[8px] text-muted"
                >
                  →
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between border-t border-line/80 pt-2">
        <span className="font-mono text-[9.5px] text-muted">{spec.footerMeta}</span>
        <span className="h-1.5 w-10 rounded-full bg-brand/30" />
      </div>
    </div>
  )
}

function ProjectPreview({ p }: { p: ProjectItem }) {
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [p.imageUrl])

  if (p.imageUrl && !imgFailed) {
    return (
      <img
        src={p.imageUrl}
        alt={p.title}
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover"
      />
    )
  }

  const key = (p.previewType || p.id || '').toLowerCase()
  const titleLower = p.title.toLowerCase()
  if (WORKFLOW_PREVIEWS[key]) {
    return <WorkflowDiagramPreview spec={WORKFLOW_PREVIEWS[key]} />
  }
  if (titleLower.includes('ai shopkeeper') || titleLower.includes('messenger vision')) {
    return <WorkflowDiagramPreview spec={WORKFLOW_PREVIEWS['ai-shopkeeper']} />
  }
  if (titleLower.includes('rag support') || titleLower.includes('lead qualification agent')) {
    return <WorkflowDiagramPreview spec={WORKFLOW_PREVIEWS['ai-rag-support']} />
  }
  if (titleLower.includes('invoice') || titleLower.includes('expense reconciliation')) {
    return <WorkflowDiagramPreview spec={WORKFLOW_PREVIEWS['ai-invoice-reconciliation']} />
  }
  if (key.includes('truemargin') || titleLower.includes('truemargin')) {
    return <TrueMarginPreview />
  }
  if (key.includes('tech-dots') || key.includes('agency') || titleLower.includes('tech dots')) {
    return <AgencyPreview />
  }
  if (key.includes('pharma') || titleLower.includes('pharma')) {
    return <PharmaKhataPreview />
  }
  return <GenericProjectPreview url={p.liveUrl} title={p.title} />
}

const DEFAULT_WORK_FILTERS = ['All', 'SaaS', 'Web', 'AI & Automation'] as const

function localizeProject(project: ProjectItem, isBn: boolean): ProjectItem {
  if (!isBn) return project
  const bn = getBnProjectTranslation(project)
  if (!bn) return project
  return {
    ...project,
    category: bn.category,
    status: bn.status,
    badge: bn.status,
    title: bn.title,
    tagline: bn.tagline,
    impact: bn.tagline,
    problem: bn.problem,
    whatIBuilt: bn.solution,
    solution: bn.solution,
    solutionHighlight: undefined,
    architecture: bn.architecture,
    keyImpact: bn.keyImpact,
    features: [],
  }
}

function ProjectCard({
  p,
  onOpenCaseStudy,
  className = '',
}: {
  p: ProjectItem
  onOpenCaseStudy: (p: ProjectItem) => void
  className?: string
}) {
  const { isBn } = useLanguage()
  const statusLabel = p.status || p.badge
  const tagline = p.tagline || p.impact || p.problem
  const viewLabel = isBn ? BN_COPY.work.viewCaseStudy : 'View Case Study'
  const liveLabel = isBn ? BN_COPY.work.liveSite : 'Live Site'
  const demoLabel = isBn ? BN_COPY.work.watchDemo : 'Watch Demo'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => {
        trackAnalyticsEvent('project_click', `Case Study: ${p.title}`)
        onOpenCaseStudy(p)
      }}
      className={`group flex cursor-pointer flex-col rounded-3xl border border-line bg-white p-5 transition-colors hover:border-ink/20 md:p-6 ${className}`}
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-paper">
        <div className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
          <ProjectPreview p={p} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-line bg-paper px-2.5 py-1 font-mono text-[10.5px] tracking-[0.04em] text-body">
          {p.category}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] tracking-[0.04em] ${
            p.badgeTone === 'brand'
              ? 'border border-brand/20 bg-brand-tint text-brand-deep'
              : 'border border-line bg-paper text-muted'
          }`}
        >
          {p.badgeTone === 'brand' && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
          {statusLabel}
        </span>
      </div>

      <h3 className="mt-3.5 text-[19px] leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-brand md:text-[20px]">
        {p.title}
      </h3>
      {tagline && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-body">{tagline}</p>}

      {p.chips.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.chips.map((c) => (
            <Chip key={c}>{c}</Chip>
          ))}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
        <div className="flex w-full items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              trackAnalyticsEvent('project_click', `Case Study: ${p.title}`)
              onOpenCaseStudy(p)
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-brand"
          >
            {viewLabel}
          </button>

          {p.liveUrl ? (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => {
                e.stopPropagation()
                trackAnalyticsEvent('project_click', `Project Live: ${p.title}`)
              }}
              className="group/link inline-flex items-center gap-1 text-xs font-medium text-ink transition-colors hover:text-brand"
            >
              {liveLabel}
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              />
            </a>
          ) : p.demoUrl ? (
            <a
              href={p.demoUrl}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                trackAnalyticsEvent('project_click', `Project Demo: ${p.title}`)
                onOpenCaseStudy(p)
              }}
              className="group/link inline-flex items-center gap-1 text-xs font-medium text-ink transition-colors hover:text-brand"
            >
              {demoLabel}
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              />
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  )
}

function toLoomEmbed(url: string) {
  return url.replace('/share/', '/embed/')
}

function renderFeatureItem(feature: string): ReactNode {
  const colonIdx = feature.indexOf(':')
  if (colonIdx > 0 && colonIdx < 60) {
    const heading = feature.slice(0, colonIdx).trim()
    const desc = feature.slice(colonIdx + 1).trim()
    return (
      <>
        <strong className="font-semibold text-ink">{heading}:</strong> {desc}
      </>
    )
  }
  return feature
}

function CaseStudyModal({
  project,
  bookingUrl,
  bookingCtaText,
  onClose,
}: {
  project: ProjectItem | null
  bookingUrl: string
  bookingCtaText: string
  onClose: () => void
}) {
  const { isBn } = useLanguage()
  const labels = isBn
    ? BN_COPY.work.modal
    : {
        problem: 'The Problem',
        solution: 'The Solution',
        architecture: 'System Architecture (Workflow Steps)',
        features: 'Key Features',
        techStack: 'Tech Stack',
        keyImpact: 'Key Impact',
        demoLabel: 'Live Demo',
        demoPrompt: 'Want to see this workflow running on real sample data? Book a quick walkthrough call.',
        demoCta: 'Request Live Demo',
        walkthroughLabel: 'Demo Walkthrough',
        bottomPrompt: 'Want a similar workflow built?',
        bottomCta: bookingCtaText,
        close: 'Close',
      }
  const liveSiteLabel = isBn ? BN_COPY.work.liveSite : 'Live Site'

  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} case study`}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-[780px] flex-col overflow-hidden rounded-t-3xl border border-line bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-3xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-line bg-paper px-2.5 py-1 font-mono text-[10.5px] tracking-[0.04em] text-body">
                  {project.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] tracking-[0.04em] ${
                    project.badgeTone === 'brand'
                      ? 'border border-brand/20 bg-brand-tint text-brand-deep'
                      : 'border border-line bg-paper text-muted'
                  }`}
                >
                  {project.badgeTone === 'brand' && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
                  {project.status || project.badge}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-paper"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-7">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-paper">
                <ProjectPreview p={project} />
              </div>

              <div>
                <h3 className="font-display text-2xl leading-tight tracking-[-0.03em] text-ink md:text-[26px]">
                  {project.title}
                </h3>
                {(project.tagline || project.impact) && (
                  <p className="mt-2.5 text-[15px] leading-relaxed text-body md:text-base">
                    {project.tagline || project.impact}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {project.problem && (
                  <div className="rounded-2xl border border-line bg-paper p-5">
                    <p className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{labels.problem}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-body">{project.problem}</p>
                  </div>
                )}

                {(project.whatIBuilt || project.solution) && (
                  <div className="rounded-2xl border border-line bg-paper p-5">
                    <p className="font-mono text-[11px] tracking-[0.08em] text-brand uppercase">{labels.solution}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-body">
                      {renderWithHighlight(project.whatIBuilt || project.solution, project.solutionHighlight)}
                    </p>
                  </div>
                )}
              </div>

              {project.architecture && project.architecture.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{labels.architecture}</p>
                  <ol className="mt-3 space-y-2.5">
                    {project.architecture.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3.5 rounded-2xl border border-line bg-paper/70 px-4 py-3 text-sm leading-relaxed text-body"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-medium text-white">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {project.features.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{labels.features}</p>
                  <ul className="mt-3 space-y-2.5">
                    {project.features.map((feat, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-2xl border border-line bg-paper/60 px-4 py-3 text-sm leading-relaxed text-body"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        <span>{renderFeatureItem(feat)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.keyImpact && project.keyImpact.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] tracking-[0.08em] text-brand uppercase">{labels.keyImpact}</p>
                  <ul className="mt-3 space-y-2">
                    {project.keyImpact.map((impactItem, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand-tint/45 px-4 py-3 text-sm leading-relaxed text-ink"
                      >
                        <Check size={16} className="mt-0.5 shrink-0 text-brand" />
                        <span>{impactItem}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.loomUrl ? (
                <div id="demo-placeholder">
                  <p className="mb-2.5 font-mono text-[11px] tracking-[0.08em] text-muted uppercase">
                    {labels.walkthroughLabel}
                  </p>
                  <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-paper">
                    <iframe
                      src={toLoomEmbed(project.loomUrl)}
                      title={`${project.title} walkthrough`}
                      className="absolute inset-0 h-full w-full"
                      allow="autoplay; fullscreen"
                      allowFullScreen
                    />
                  </div>
                </div>
              ) : project.demoUrl ? (
                <div
                  id="demo-placeholder"
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-line bg-paper p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{labels.demoLabel}</p>
                    <p className="mt-1 text-sm text-body">{labels.demoPrompt}</p>
                  </div>
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackAnalyticsEvent('cta_click', `Modal Demo CTA: ${project.title}`)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink/30"
                  >
                    {labels.demoCta}
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              ) : null}

              {project.chips.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{labels.techStack}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {project.chips.map((c) => (
                      <Chip key={c}>{c}</Chip>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/70 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="hidden text-xs text-muted sm:inline">{labels.bottomPrompt}</span>
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackAnalyticsEvent('cta_click', `Modal CTA: ${project.title}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand"
                >
                  <Calendar size={15} />
                  {labels.bottomCta}
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackAnalyticsEvent('project_click', `Project Live: ${project.title}`)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/30"
                  >
                    {liveSiteLabel}
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper"
              >
                {labels.close}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function matchesProjectFilter(project: ProjectItem, filter: string): boolean {
  return project.filterTag === filter || project.tags.includes(filter)
}

function Work({
  workMeta,
  projects,
  bookingUrl,
  bookingCtaText,
}: {
  workMeta: WorkMetaContent
  projects: ProjectItem[]
  bookingUrl: string
  bookingCtaText: string
}) {
  const { isBn } = useLanguage()
  const allLabel = workMeta.allFilterLabel || 'All'
  const [filter, setFilter] = useState<string>(allLabel)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const isPointerDownRef = useRef(false)
  const dragMovedRef = useRef(false)
  const dragStartXRef = useRef(0)
  const dragStartScrollLeftRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isTouching, setIsTouching] = useState(false)
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    activeIndex: 0,
  })

  const baseTabs = workMeta.filterTabs.length > 0 ? workMeta.filterTabs : [...DEFAULT_WORK_FILTERS.slice(1)]
  const projectTabs = Array.from(new Set(projects.flatMap((p) => [p.filterTag, ...p.tags]))).filter(Boolean)
  const preferredOrder = ['SaaS', 'Web', 'AI & Automation']
  const candidateTabs = Array.from(new Set([...preferredOrder, ...baseTabs, ...projectTabs])).filter(
    (t) => t !== allLabel,
  )
  const activeTabs = candidateTabs.filter((tab) => projects.some((p) => matchesProjectFilter(p, tab)))
  const filters = [allLabel, ...activeTabs]
  const activeFilter = filters.includes(filter) ? filter : allLabel
  const visible = projects.filter((p) => activeFilter === allLabel || matchesProjectFilter(p, activeFilter))

  const getCardStep = useCallback((el: HTMLDivElement): number => {
    const firstCard = el.firstElementChild as HTMLElement | null
    const gap = 24 // matches gap-6
    return (firstCard?.offsetWidth || 380) + gap
  }, [])

  const updateScrollState = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const hasOverflow = maxScroll > 8

    const step = getCardStep(el)
    let activeIndex = step > 0 ? Math.round(el.scrollLeft / step) : 0
    if (hasOverflow && el.scrollLeft >= maxScroll - 10) {
      activeIndex = Math.max(0, visible.length - 1)
    }
    activeIndex = Math.max(0, Math.min(visible.length - 1, activeIndex))

    setScrollState((prev) =>
      prev.hasOverflow === hasOverflow && prev.activeIndex === activeIndex
        ? prev
        : { hasOverflow, activeIndex },
    )
  }, [getCardStep, visible.length])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const raf = requestAnimationFrame(updateScrollState)
    const timer = window.setTimeout(updateScrollState, 320)

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollState) : null
    ro?.observe(el)
    window.addEventListener('resize', updateScrollState)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      ro?.disconnect()
      window.removeEventListener('resize', updateScrollState)
    }
  }, [updateScrollState, activeFilter, visible.length])

  const stepCarousel = useCallback(
    (direction: -1 | 1) => {
      const el = trackRef.current
      if (!el) return
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
      if (maxScroll <= 8) return
      const step = getCardStep(el)

      if (direction === 1) {
        if (el.scrollLeft >= maxScroll - 12) {
          el.scrollTo({ left: 0, behavior: 'smooth' })
        } else {
          el.scrollBy({ left: step, behavior: 'smooth' })
        }
      } else {
        if (el.scrollLeft <= 12) {
          el.scrollTo({ left: maxScroll, behavior: 'smooth' })
        } else {
          el.scrollBy({ left: -step, behavior: 'smooth' })
        }
      }
    },
    [getCardStep],
  )

  useEffect(() => {
    if (!scrollState.hasOverflow || isHovered || isTouching || isDragging || selectedProjectId !== null) {
      return
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return
      stepCarousel(1)
    }, 4500)

    return () => window.clearInterval(intervalId)
  }, [scrollState.hasOverflow, isHovered, isTouching, isDragging, selectedProjectId, stepCarousel])

  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!isPointerDownRef.current) return
      const el = trackRef.current
      if (!el) return
      const delta = e.pageX - dragStartXRef.current
      if (Math.abs(delta) > 5) {
        dragMovedRef.current = true
        setIsDragging(true)
        el.scrollLeft = dragStartScrollLeftRef.current - delta
      }
    }

    const handleWindowMouseUp = () => {
      if (!isPointerDownRef.current) return
      isPointerDownRef.current = false
      setIsDragging(false)
      if (dragMovedRef.current) {
        window.setTimeout(() => {
          dragMovedRef.current = false
        }, 80)
      }
    }

    window.addEventListener('mousemove', handleWindowMouseMove)
    window.addEventListener('mouseup', handleWindowMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove)
      window.removeEventListener('mouseup', handleWindowMouseUp)
    }
  }, [])

  const handleTrackMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    if ((e.target as HTMLElement).closest('button, a')) return
    const el = trackRef.current
    if (!el) return
    isPointerDownRef.current = true
    dragMovedRef.current = false
    dragStartXRef.current = e.pageX
    dragStartScrollLeftRef.current = el.scrollLeft
  }

  const handleFilterChange = (nextFilter: string) => {
    setFilter(nextFilter)
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' })
    }
  }

  const scrollToCard = (index: number) => {
    const el = trackRef.current
    if (!el) return
    const step = getCardStep(el)
    const targetLeft = index === visible.length - 1 ? el.scrollWidth - el.clientWidth : index * step
    el.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
  }

  const localizedVisible = visible.map((p) => localizeProject(p, isBn))
  const selectedProject = selectedProjectId
    ? localizedVisible.find((p) => p.id === selectedProjectId) ??
      (() => {
        const found = projects.find((p) => p.id === selectedProjectId)
        return found ? localizeProject(found, isBn) : null
      })()
    : null

  return (
    <section id="work" className="bg-paper py-24">
      <div className={container}>
        <SectionHeading
          eyebrow={isBn ? BN_COPY.work.eyebrow : workMeta.eyebrow}
          title={isBn ? BN_COPY.work.title : workMeta.title}
        />

        <Reveal delay={0.05} className="mt-8 flex justify-center">
          <PillTabs
            tabs={filters}
            active={activeFilter}
            onChange={handleFilterChange}
            layoutId="work-filter"
            renderLabel={(tab) => (isBn ? (BN_COPY.work.filterLabels[tab] ?? tab) : tab)}
          />
        </Reveal>

        <div
          className="relative mt-10"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsTouching(true)}
          onTouchEnd={() => setIsTouching(false)}
          onTouchCancel={() => setIsTouching(false)}
        >
          {scrollState.hasOverflow && (
            <>
              <button
                type="button"
                onClick={() => stepCarousel(-1)}
                aria-label="Previous project"
                className="absolute top-1/2 left-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-md transition hover:bg-neutral-900 hover:text-white sm:-left-4 sm:h-11 sm:w-11 lg:-left-5"
              >
                <ArrowLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() => stepCarousel(1)}
                aria-label="Next project"
                className="absolute top-1/2 right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-md transition hover:bg-neutral-900 hover:text-white sm:-right-4 sm:h-11 sm:w-11 lg:-right-5"
              >
                <ArrowRight size={17} />
              </button>
            </>
          )}

          <div
            ref={trackRef}
            onScroll={updateScrollState}
            onMouseDown={handleTrackMouseDown}
            className={`no-scrollbar -mx-4 flex items-stretch gap-6 overflow-x-auto px-4 py-2 scroll-pl-4 sm:-mx-6 sm:px-6 sm:scroll-pl-6 ${
              isDragging
                ? 'cursor-grabbing select-none'
                : 'cursor-grab snap-x snap-mandatory scroll-smooth'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {localizedVisible.map((p) => (
                <ProjectCard
                  key={p.id}
                  p={p}
                  onOpenCaseStudy={(proj) => {
                    if (dragMovedRef.current) return
                    setSelectedProjectId(proj.id)
                  }}
                  className="w-[85vw] shrink-0 snap-start sm:w-[360px] lg:w-[380px]"
                />
              ))}
            </AnimatePresence>
          </div>

          {scrollState.hasOverflow && localizedVisible.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2" aria-label="Project carousel pagination">
              {localizedVisible.map((p, idx) => {
                const isActive = idx === scrollState.activeIndex
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => scrollToCard(idx)}
                    aria-label={`Show project ${idx + 1}: ${p.title}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive ? 'w-6 bg-ink' : 'w-2 bg-ink/20 hover:bg-ink/40'
                    }`}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>
      <CaseStudyModal
        project={selectedProject}
        bookingUrl={bookingUrl}
        bookingCtaText={bookingCtaText}
        onClose={() => setSelectedProjectId(null)}
      />
    </section>
  )
}

/* ------------------------------ stack ------------------------------ */

const DEFAULT_STACK_GROUP_META = [
  { icon: 'layers', indexLabel: '01 / FRONTEND', specs: ['Responsive PWA', 'SEO Ready', 'Fast Load'] },
  { icon: 'database', indexLabel: '02 / INFRASTRUCTURE', specs: ['Serverless', 'Row-Level Security', 'Zero-Downtime'] },
  { icon: 'bot', indexLabel: '03 / INTELLIGENCE', specs: ['Custom Agents', '24/7 Workflows', 'API Synced'] },
] as const

function Stack({ stack }: { stack: StackContent }) {
  const { isBn } = useLanguage()
  const groups = stack.groups.length > 0 ? stack.groups : []
  const [activeIndex, setActiveIndex] = useState(0)

  const safeIndex = groups.length > 0 ? Math.min(activeIndex, groups.length - 1) : 0
  const activeGroup = groups[safeIndex]
  const fallback = DEFAULT_STACK_GROUP_META[safeIndex % DEFAULT_STACK_GROUP_META.length]
  const bnCard = isBn ? BN_COPY.stack.cards[safeIndex] : undefined

  const eyebrow = isBn ? BN_COPY.stack.eyebrow : stack.eyebrow
  const title = isBn ? BN_COPY.stack.title : stack.title
  const activeSubtitle = bnCard?.subtitle ?? activeGroup?.subtitle
  const activeSpecs =
    bnCard?.specs ??
    (activeGroup?.specs && activeGroup.specs.length > 0 ? activeGroup.specs : fallback.specs)

  return (
    <section id="stack" className="bg-paper pb-16 md:pb-20">
      <div className={container}>
        <div className="border-t border-line pt-14 md:pt-16">
          <SectionHeading eyebrow={eyebrow} title={title} />

          {groups.length > 0 && (
            <>
              <div className="mt-8 flex justify-center">
                <div
                  role="tablist"
                  aria-label={title}
                  className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-full border border-neutral-200 bg-white p-1.5 shadow-sm"
                >
                  {groups.map((group, idx) => {
                    const isActive = idx === safeIndex
                    const label = (isBn ? BN_COPY.stack.cards[idx]?.title : undefined) ?? group.category
                    return (
                      <button
                        key={group.category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveIndex(idx)}
                        className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors md:px-5 ${
                          isActive ? 'text-white' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="stack-active-tab"
                            className="absolute inset-0 rounded-full bg-neutral-950"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className="relative whitespace-nowrap">{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {activeSubtitle && (
                <p className="mx-auto mt-4 max-w-xl text-center text-sm leading-relaxed text-neutral-600 md:text-base">
                  {activeSubtitle}
                </p>
              )}

              <div
                key={activeGroup.category}
                role="tabpanel"
                className="mx-auto mt-8 flex max-w-5xl flex-wrap justify-center gap-4"
              >
                {activeGroup.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex w-[150px] flex-col items-center justify-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_8px_24px_rgb(0,0,0,0.04)] sm:w-[168px]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100/80 text-neutral-800">
                      {renderPortfolioIcon(item.icon, 20, 'braces')}
                    </span>
                    <span className="font-mono text-xs leading-snug text-neutral-800 sm:text-sm">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>

              {activeSpecs.length > 0 && (
                <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-xs text-neutral-500">
                  {activeSpecs.map((spec) => (
                    <span key={spec} className="inline-flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {spec}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------- process ----------------------------- */

const DEFAULT_PROCESS_FALLBACK_KEYS = ['braincircuit', 'layers', 'trendingup'] as const

function Process({ process }: { process: ProcessContent }) {
  const { isBn } = useLanguage()
  const eyebrow = isBn ? BN_COPY.process.eyebrow : process.eyebrow
  const title = isBn ? BN_COPY.process.title : process.title
  const subtitle = isBn ? BN_COPY.process.subtitle : process.subtitle

  return (
    <section id="process" className="bg-white py-24">
      <div className={container}>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {process.steps.map((s, i) => {
            const bnStep = isBn ? BN_COPY.process.steps[i] : undefined
            const stepNum = bnStep?.n ?? s.n
            const stepTitle = bnStep?.title ?? s.title
            const stepBody = bnStep?.body ?? s.body
            return (
              <Reveal key={`${s.n}-${i}`} delay={i * 0.08}>
                <article className="group flex h-full min-h-[280px] flex-col justify-between rounded-3xl border border-[#222926] bg-ink p-8 text-white transition-transform duration-300 hover:-translate-y-1 md:min-h-[320px]">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-sm text-brand">{stepNum}</span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-brand">
                      {renderPortfolioIcon(s.icon, 20, DEFAULT_PROCESS_FALLBACK_KEYS[i % DEFAULT_PROCESS_FALLBACK_KEYS.length])}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[22px] leading-snug text-white">{stepTitle}</h3>
                    <p className="mt-3 text-[15px] text-[#A1A1AA]">{stepBody}</p>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------- services ---------------------------- */

const DEFAULT_SERVICE_FALLBACK_KEYS = ['layoutdashboard', 'globe', 'workflow'] as const

function Services({ services, bookingUrl }: { services: ServicesContent; bookingUrl: string }) {
  const { isBn } = useLanguage()
  const eyebrow = isBn ? BN_COPY.services.eyebrow : services.eyebrow
  const title = isBn ? BN_COPY.services.title : services.title
  const subtitle = isBn ? BN_COPY.services.subtitle : services.subtitle

  return (
    <section id="services" className="bg-white pb-24">
      <div className={container}>
        <div className="border-t border-line pt-20 md:pt-24">
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {services.items.map((s, i) => {
              const bnItem = isBn ? BN_COPY.services.items[i] : undefined
              const itemTitle = bnItem?.title ?? s.title
              const itemBody = bnItem?.body ?? s.body
              const itemTag = bnItem?.tag ?? s.tag
              return (
                <Reveal key={`${s.title}-${i}`} delay={i * 0.08}>
                  <article className="group flex h-full min-h-[300px] flex-col justify-between rounded-3xl border border-line bg-paper p-8 transition-colors hover:border-ink/15">
                    <div>
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-tint text-brand">
                        {renderPortfolioIcon(s.icon, 22, DEFAULT_SERVICE_FALLBACK_KEYS[i % DEFAULT_SERVICE_FALLBACK_KEYS.length])}
                      </span>
                      <h3 className="mt-6 text-[22px] leading-snug">{itemTitle}</h3>
                      <p className="mt-3 text-[15px] text-body">{itemBody}</p>
                    </div>
                    <div className="mt-8 flex items-center justify-between">
                      <span className="rounded-full border border-line bg-white px-3.5 py-1.5 font-mono text-xs text-ink">
                        {itemTag}
                      </span>
                      <a
                        href={s.ctaUrl || bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackAnalyticsEvent('cta_click', `Service CTA: ${s.title}`)}
                        aria-label={`Discuss ${itemTitle}`}
                        className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-brand"
                      >
                        <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:rotate-45" />
                      </a>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ about ------------------------------ */

function About({ about }: { about: AboutContent }) {
  const { isBn } = useLanguage()
  const eyebrow = isBn ? BN_COPY.about.eyebrow : about.eyebrow
  const title = isBn ? BN_COPY.about.title : about.title
  const paragraphs = isBn ? BN_COPY.about.paragraphs : about.paragraphs
  const bioHighlight = isBn ? BN_COPY.about.bioHighlight : about.bioHighlight
  const caption = isBn ? BN_COPY.about.caption : about.caption

  return (
    <section id="about" className="bg-paper py-24">
      <div className={container}>
        <Reveal>
          <div className="grid grid-cols-1 gap-10 rounded-3xl border border-line bg-white p-6 md:grid-cols-[62fr_38fr] md:gap-12 md:p-12">
            <div className="order-2 flex flex-col justify-center md:order-1">
              <p className="font-mono text-xs tracking-[0.12em] text-brand">{eyebrow}</p>
              <h2 className={`mt-4 text-[28px] md:text-[32px] ${isBn ? 'leading-[1.35]' : 'leading-[1.15]'}`}>
                {title}
              </h2>
              <div className={`mt-6 text-base text-body ${isBn ? 'space-y-4 leading-relaxed' : 'space-y-5'}`}>
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{renderWithHighlight(paragraph, bioHighlight)}</p>
                ))}
              </div>
            </div>

            <figure className="order-1 md:order-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-[#EFEDE8]">
                {about.headshotUrl ? (
                  <img
                    src={about.headshotUrl}
                    alt={about.headshotAlt}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-end">
                    <User size={180} strokeWidth={1} className="-mb-6 text-[#D9D6CF]" />
                    <span className="absolute top-4 left-4 rounded-full bg-white/80 px-2.5 py-1 font-mono text-[10px] text-muted">
                      {isBn ? BN_COPY.about.placeholder : 'Portrait placeholder'}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 font-mono text-xs text-muted">{caption}</figcaption>
            </figure>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ----------------------------- contact ----------------------------- */

function renderSocialIcon(link: SocialLinkItem) {
  const key = (link.platform || link.label).toLowerCase()
  if (key.includes('github')) return <GithubIcon size={17} />
  if (key.includes('linkedin')) return <LinkedinIcon size={16} />
  if (key.includes('whatsapp')) return <WhatsappIcon size={17} />
  if (key.includes('mail') || key.includes('email')) return <Mail size={17} />
  if (key === 'x' || key.includes('twitter')) return <XIcon size={15} />
  if (key.includes('youtube')) return <YoutubeIcon size={17} />
  if (key.includes('instagram')) return <InstagramIcon size={16} />
  return <Globe size={16} />
}

const LEAD_PROJECT_TYPES = [
  'Custom Web App / MVP',
  'Business Website',
  'AI & Workflow Automation',
  'Other',
] as const

function QuickMessageModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { isBn } = useLanguage()
  const q = BN_COPY.quickMessage
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [projectType, setProjectType] = useState<string>(LEAD_PROJECT_TYPES[0])
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSubmitting(true)
    setErrorMsg('')
    const res = await submitLead({ name, email, projectType, message })
    setSubmitting(false)
    if (res.ok) {
      trackAnalyticsEvent('cta_click', `Lead Submitted: ${projectType}`)
      setSubmitted(true)
      setName('')
      setEmail('')
      setMessage('')
    } else {
      setErrorMsg(res.error)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Send a quick message"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] overflow-hidden rounded-3xl border border-line bg-white"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                  {isBn ? q.title : 'Send a Quick Message'}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {isBn ? q.subtitle : 'Direct to my inbox — usually reply within a few hours'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setErrorMsg('')
                  onClose()
                }}
                aria-label="Close message form"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-paper"
              >
                <X size={18} />
              </button>
            </div>

            {submitted ? (
              <div className="space-y-4 p-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-tint text-brand">
                  <Check size={22} strokeWidth={2.5} />
                </span>
                <h3 className="text-xl text-ink">{isBn ? q.receivedTitle : 'Message received'}</h3>
                <p className="mx-auto max-w-[360px] text-sm text-body">
                  {isBn ? q.receivedBody : "Thanks for reaching out. I'll review your note and reply to your email shortly."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    onClose()
                  }}
                  className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand"
                >
                  {isBn ? q.done : 'Done'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 p-6">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                      {isBn ? q.nameLabel : 'Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isBn ? q.namePlaceholder : 'Your name'}
                      className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                      {isBn ? q.emailLabel : 'Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isBn ? q.emailPlaceholder : 'you@company.com'}
                      className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    {isBn ? q.typeLabel : 'Project Type'}
                  </label>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                  >
                    {LEAD_PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {isBn ? (q.types.find((t) => t.value === type)?.label ?? type) : type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    {isBn ? q.messageLabel : 'Message *'}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={isBn ? q.messagePlaceholder : "Briefly share what you're building or trying to automate..."}
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                  />
                </div>

                {errorMsg && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{errorMsg}</p>}

                <div className="flex justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper"
                  >
                    {isBn ? q.cancel : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand disabled:opacity-50"
                  >
                    {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                    {isBn ? q.submit : 'Send Message'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Contact({ footer }: { footer: FooterContent }) {
  const { isBn } = useLanguage()
  const [copied, setCopied] = useState(false)
  const [messageOpen, setMessageOpen] = useState(false)

  const directEmail = footer.email || 'sabbirhossanspd@gmail.com'

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(directEmail)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = directEmail
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const outline =
    'inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3 text-[15px] font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5 sm:w-auto'

  const c = BN_COPY.contact

  return (
    <section id="contact" className="bg-white py-16">
      <div className={container}>
        <Reveal>
          <div className="rounded-[32px] bg-ink px-6 py-16 text-center text-white md:px-8 md:py-20">
            <p className="font-mono text-xs tracking-[0.12em] text-brand">{isBn ? c.eyebrow : footer.eyebrow}</p>
            <h2
              className={`mx-auto mt-5 max-w-[760px] text-[30px] text-white md:text-[44px] ${
                isBn ? 'leading-[1.35]' : 'leading-[1.1]'
              }`}
            >
              {isBn ? c.headline : footer.title}
            </h2>
            <p className="mx-auto mt-5 max-w-[540px] text-base text-[#A1A1AA] md:text-lg">
              {isBn ? c.subtext : footer.subtitle}
            </p>

            <div className="mx-auto mt-10 flex max-w-[360px] flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap">
              <a
                href={footer.bookingUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackAnalyticsEvent('cta_click', 'Contact: Book a 15-Min Call')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-brand-tint sm:w-auto"
              >
                <Calendar size={17} />
                {isBn ? c.primaryCta : footer.bookingCtaText}
              </a>
              <a
                href={footer.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackAnalyticsEvent('cta_click', 'Contact: WhatsApp')}
                className={outline}
              >
                <MessageCircle size={17} />
                {isBn ? c.whatsappCta : footer.whatsappCtaText}
              </a>
              <button type="button" onClick={() => setMessageOpen(true)} className={outline}>
                <Send size={16} />
                {isBn ? c.quickMessageBtn : 'Send a Quick Message'}
              </button>
              <button type="button" onClick={copyEmail} className={outline} aria-live="polite">
                {copied ? <Check size={17} className="text-brand" /> : <Copy size={17} />}
                {copied ? (isBn ? c.copiedBtn : 'Copied!') : isBn ? c.copyEmailBtn : footer.copyEmailText}
              </button>
            </div>

            {directEmail && (
              <p className="mt-7 font-mono text-xs text-[#A1A1AA]">
                {isBn ? c.directEmailLabel : 'Email:'}{' '}
                <a href={`mailto:${directEmail}`} className="text-white underline-offset-4 hover:text-brand hover:underline">
                  {directEmail}
                </a>
              </p>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {footer.socialLinks.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/30 hover:text-white"
                >
                  {renderSocialIcon(s)}
                </a>
              ))}
            </div>

            <p className="mt-12 border-t border-white/10 pt-6 text-xs text-[#71717A]">
              {isBn ? c.copyright : footer.copyright}
            </p>
          </div>
        </Reveal>
      </div>
      <QuickMessageModal open={messageOpen} onClose={() => setMessageOpen(false)} />
    </section>
  )
}

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 640)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white shadow-lg ring-1 ring-white/10 transition-colors hover:bg-brand md:right-8 md:bottom-8"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

/* ----------------------------- reviews ----------------------------- */

function ReviewModal({
  open,
  projects,
  onClose,
}: {
  open: boolean
  projects: ProjectItem[]
  onClose: () => void
}) {
  const { isBn } = useLanguage()
  const r = BN_COPY.reviews
  const [author, setAuthor] = useState('')
  const [role, setRole] = useState('')
  const [company, setCompany] = useState('')
  const [projectTitle, setProjectTitle] = useState('')
  const [rating, setRating] = useState(5)
  const [quote, setQuote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !quote.trim()) return
    setSubmitting(true)
    setStatus(null)
    const res = await submitPublicReview({ author, role, company, projectTitle, rating, quote })
    setSubmitting(false)
    if (res.ok) {
      setStatus({
        type: 'success',
        message: isBn ? r.submitted : 'Thank you! Your review was submitted and is awaiting approval.',
      })
      setAuthor('')
      setRole('')
      setCompany('')
      setProjectTitle('')
      setRating(5)
      setQuote('')
    } else {
      setStatus({ type: 'error', message: res.error })
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Leave a review"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] overflow-hidden rounded-3xl border border-line bg-white"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                  {isBn ? r.modalTitle : 'Leave a Review'}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {isBn ? r.modalSubtitle : 'Share feedback on our work together'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close review modal"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-paper"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <span className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                  {isBn ? r.ratingLabel : 'Rating'}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} out of 5`}
                      className="rounded-lg p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        size={22}
                        className={value <= rating ? 'fill-brand text-brand' : 'text-line'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    {isBn ? r.nameLabel : 'Your Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    {isBn ? r.roleLabel : 'Role / Title'}
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Founder"
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    {isBn ? r.companyLabel : 'Company (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Studio"
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    {isBn ? r.projectLabel : 'Project (Optional)'}
                  </label>
                  <select
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                  >
                    <option value="">{isBn ? r.projectGeneral : 'General / All Work'}</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                  {isBn ? r.quoteLabel : 'Your Review *'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder={isBn ? r.quotePlaceholder : 'How did the project or automation help your business?'}
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </div>

              {status && (
                <p
                  className={`rounded-xl px-3.5 py-2.5 text-xs ${
                    status.type === 'success' ? 'bg-brand-tint text-brand-deep' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {status.message}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper"
                >
                  {isBn ? r.close : 'Close'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand disabled:opacity-50"
                >
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  {isBn ? r.submit : 'Submit Review'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ReviewsSection({ reviews, projects }: { reviews: ReviewsContent; projects: ProjectItem[] }) {
  const { isBn } = useLanguage()
  const r = BN_COPY.reviews
  const [modalOpen, setModalOpen] = useState(false)
  const approvedReviews = reviews.items.filter((item) => item.approved)

  if (!reviews.enabled) return null
  if (approvedReviews.length === 0 && !reviews.allowPublicSubmission) return null

  return (
    <section id="reviews" className="bg-white pt-24 pb-8">
      <div className={container}>
        <SectionHeading
          eyebrow={isBn ? r.eyebrow : reviews.eyebrow}
          title={isBn ? r.title : reviews.title}
          subtitle={isBn ? r.subtitle : reviews.subtitle}
        />

        {approvedReviews.length > 0 ? (
          <>
            <div
              className={`mt-12 grid grid-cols-1 gap-6 ${
                approvedReviews.length === 1 ? 'mx-auto max-w-[680px]' : approvedReviews.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
              }`}
            >
              {approvedReviews.map((review, i) => (
                <Reveal key={review.id || i} delay={i * 0.06}>
                  <article className="flex h-full flex-col justify-between rounded-3xl border border-line bg-paper p-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={15}
                              className={star <= review.rating ? 'fill-brand text-brand' : 'text-line'}
                            />
                          ))}
                        </div>
                        {review.projectTitle && (
                          <span className="rounded-full border border-line bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-muted">
                            {review.projectTitle}
                          </span>
                        )}
                      </div>
                      <p className="mt-4 text-[15px] leading-relaxed text-ink">“{review.quote}”</p>
                    </div>

                    <div className="mt-6 border-t border-line pt-4">
                      <p className="font-display text-sm font-bold tracking-[-0.01em] text-ink">{review.author}</p>
                      <p className="font-mono text-xs text-muted">
                        {[review.role, review.company].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            {reviews.allowPublicSubmission && (
              <Reveal delay={0.08} className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/25 hover:bg-paper"
                >
                  <MessageSquarePlus size={16} />
                  {isBn ? r.ctaLabel : reviews.ctaLabel}
                </button>
              </Reveal>
            )}
          </>
        ) : (
          <Reveal delay={0.05} className="mt-10">
            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-line bg-paper p-6 text-center sm:flex-row sm:px-8 sm:text-left">
              <div>
                <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                  {isBn ? r.emptyTitle : 'Worked together recently?'}
                </p>
                <p className="mt-1 text-sm text-body">
                  {isBn ? r.emptySubtitle : 'Share a quick review about your website, web app, or automation project.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-brand"
              >
                <MessageSquarePlus size={16} />
                {isBn ? r.ctaLabel : reviews.ctaLabel}
              </button>
            </div>
          </Reveal>
        )}
      </div>

      <ReviewModal open={modalOpen} projects={projects} onClose={() => setModalOpen(false)} />
    </section>
  )
}

/* ------------------------- custom sections ------------------------- */

function CustomSectionBlock({ section }: { section: CustomSection }) {
  if (section.items.length === 0) return null
  const isPaper = section.surface === 'paper'
  const cardBg = isPaper ? 'bg-white' : 'bg-paper'

  return (
    <section className={`${isPaper ? 'bg-paper' : 'bg-white'} py-24`}>
      <div className={container}>
        <SectionHeading eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle || undefined} />

        {section.layout === 'faq' ? (
          <div className="mx-auto mt-12 max-w-[820px] space-y-4">
            {section.items.map((item, i) => (
              <Reveal key={item.id || i} delay={i * 0.05}>
                <article className={`rounded-2xl border border-line ${cardBg} p-6`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg leading-snug">{item.title}</h3>
                    {item.badge && (
                      <span className="rounded-full bg-brand-tint px-2.5 py-0.5 font-mono text-[10.5px] text-brand-deep">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.body && <p className="mt-2.5 text-[15px] text-body">{item.body}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        ) : section.layout === 'stats' ? (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {section.items.map((item, i) => (
              <Reveal key={item.id || i} delay={i * 0.06}>
                <article className={`flex h-full flex-col justify-between rounded-3xl border border-line ${cardBg} p-8`}>
                  <div>
                    {item.badge && <p className="font-display text-4xl font-extrabold tracking-[-0.03em] text-brand">{item.badge}</p>}
                    <h3 className="mt-3 text-xl leading-tight">{item.title}</h3>
                    {item.body && <p className="mt-2.5 text-[15px] text-body">{item.body}</p>}
                  </div>
                  {item.subtitle && <p className="mt-5 font-mono text-xs text-muted">{item.subtitle}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {section.items.map((item, i) => (
              <Reveal key={item.id || i} delay={i * 0.06}>
                <article className={`flex h-full flex-col justify-between rounded-3xl border border-line ${cardBg} p-7`}>
                  <div>
                    {item.badge && (
                      <span className="inline-block rounded-full bg-brand-tint px-2.5 py-1 font-mono text-[10.5px] tracking-[0.06em] text-brand-deep">
                        {item.badge}
                      </span>
                    )}
                    <h3 className="mt-4 text-xl leading-tight">{item.title}</h3>
                    {item.subtitle && <p className="mt-1 font-mono text-xs text-muted">{item.subtitle}</p>}
                    {item.body && <p className="mt-3 text-[15px] text-body">{item.body}</p>}
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group mt-6 inline-flex items-center gap-1 text-sm font-medium text-ink transition-colors hover:text-brand"
                    >
                      Learn More
                      <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  if (!content) return
  let el = document.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function PortfolioHomeInner() {
  const { isBn } = useLanguage()
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA)

  useEffect(() => {
    const resolvedTitle = portfolio.seoSettings.siteTitle || portfolio.siteMeta.siteTitle
    document.title = resolvedTitle
    setMetaTag('meta[name="description"]', 'name', 'description', portfolio.seoSettings.metaDescription)
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', resolvedTitle)
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', portfolio.seoSettings.metaDescription)
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', portfolio.seoSettings.ogImageUrl)
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedTitle)
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', portfolio.seoSettings.metaDescription)
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', portfolio.seoSettings.ogImageUrl)

    if (portfolio.seoSettings.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = portfolio.seoSettings.faviconUrl
    }
  }, [portfolio.seoSettings, portfolio.siteMeta.siteTitle])

  useEffect(() => {
    trackAnalyticsEvent('page_view', window.location.pathname || '/')
  }, [])

  useEffect(() => {
    let active = true
    fetchPortfolioData().then((data) => {
      if (active) setPortfolio(data)
    })
    return () => {
      active = false
    }
  }, [])

  const bookingUrl = portfolio.footer.bookingUrl

  return (
    <div className={isBn ? 'lang-bn' : undefined}>
      <Navbar
        siteMeta={portfolio.siteMeta}
        bookingUrl={bookingUrl}
        ctaText={portfolio.footer.navCtaText}
        mobileCtaText={portfolio.footer.bookingCtaText}
      />
      <main>
        <Hero hero={portfolio.hero} seoSettings={portfolio.seoSettings} bookingUrl={bookingUrl} />
        <Work
          workMeta={portfolio.workMeta}
          projects={portfolio.projects}
          bookingUrl={bookingUrl}
          bookingCtaText={portfolio.footer.bookingCtaText}
        />
        <Stack stack={portfolio.stack} />
        <Process process={portfolio.process} />
        <Services services={portfolio.services} bookingUrl={bookingUrl} />
        <About about={portfolio.about} />
        <ReviewsSection reviews={portfolio.reviews} projects={portfolio.projects} />
        {portfolio.customSections.map((section) => (
          <CustomSectionBlock key={section.id} section={section} />
        ))}
        <Contact footer={portfolio.footer} />
      </main>
      <BackToTop />
    </div>
  )
}

function PortfolioHome() {
  return (
    <LanguageProvider>
      <PortfolioHomeInner />
    </LanguageProvider>
  )
}

export default function App() {
  const [pathname, setPathname] = useState(() => (typeof window !== 'undefined' ? window.location.pathname : '/'))

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      {isAdminPath(pathname) ? (
        <Suspense fallback={<div className="min-h-screen bg-paper" />}>
          <AdminPage />
        </Suspense>
      ) : (
        <PortfolioHome />
      )}
    </MotionConfig>
  )
}
