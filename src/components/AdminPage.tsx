import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Session } from '@supabase/supabase-js'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Check,
  Database,
  Download,
  Eye,
  ImagePlus,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MousePointerClick,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  Upload,
  User,
  Video,
  X,
} from 'lucide-react'
import {
  DEFAULT_PORTFOLIO_DATA,
  cancelAdminBooking,
  createProjectRow,
  deleteLeadRow,
  deletePortfolioAssetByUrl,
  deleteProjectRow,
  deletePublicReviewRow,
  fetchAdminBookings,
  fetchAdminPortfolioState,
  fetchAnalyticsSummary,
  fetchLeadsForAdmin,
  fetchPublicReviewsForAdmin,
  importPortfolioBackup,
  persistProjectOrder,
  rescheduleAdminBooking,
  seedDefaultProjects,
  seedInitialPortfolioData,
  setPublicReviewApproval,
  toProjectPayload,
  updateLeadStatus,
  updateProjectRow,
  uploadPortfolioAsset,
  upsertSiteContentSection,
  type AboutContent,
  type AdminBookingItem,
  type AnalyticsSummary,
  type CustomSection,
  type CustomSectionLayout,
  type FooterContent,
  type HeroContent,
  type LeadItem,
  type LeadStatus,
  type PortfolioData,
  type ProcessContent,
  type ProjectCategory,
  type ProjectItem,
  type ReviewItem,
  type ReviewsContent,
  type SeoSettingsContent,
  type ServicesContent,
  type SiteMetaContent,
  type StackContent,
  type WorkMetaContent,
} from '../lib/portfolio'
import { isCustomIconUrl, PORTFOLIO_ICON_OPTIONS, renderPortfolioIcon } from '../lib/icons'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type AdminTab =
  | 'Hero & About'
  | 'Projects'
  | 'Services & Stack'
  | 'Reviews'
  | 'Leads Inbox'
  | 'Bookings'
  | 'SEO & Settings'
  | 'Footer & Contact'

const ADMIN_TABS: readonly AdminTab[] = [
  'Hero & About',
  'Projects',
  'Services & Stack',
  'Reviews',
  'Leads Inbox',
  'Bookings',
  'SEO & Settings',
  'Footer & Contact',
]

const LEADS_AND_ANALYTICS_SQL = `-- 1. Leads Inbox table
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  project_type text not null default 'Other',
  message text not null,
  status text not null default 'New' check (status in ('New', 'Replied', 'Archived')),
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant insert on public.leads to anon;
grant select, insert, update, delete on public.leads to authenticated;

alter table public.leads enable row level security;

drop policy if exists "Public submit leads" on public.leads;
drop policy if exists "Authenticated manage leads" on public.leads;

create policy "Public submit leads"
  on public.leads for insert to anon, authenticated
  with check (true);

create policy "Authenticated manage leads"
  on public.leads for all to authenticated
  using (true) with check (true);

-- 2. Lightweight Analytics Events table
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  target_name text not null,
  created_at timestamptz not null default now()
);

grant insert on public.analytics_events to anon;
grant select, insert, delete on public.analytics_events to authenticated;

alter table public.analytics_events enable row level security;

drop policy if exists "Public log analytics" on public.analytics_events;
drop policy if exists "Authenticated read analytics" on public.analytics_events;

create policy "Public log analytics"
  on public.analytics_events for insert to anon, authenticated
  with check (true);

create policy "Authenticated read analytics"
  on public.analytics_events for select to authenticated
  using (true);`

const REVIEWS_TABLE_SQL = `create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  role text default 'Client',
  company text,
  project_title text,
  rating int not null default 5 check (rating between 1 and 5),
  quote text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select, insert on public.reviews to anon;
grant select, insert, update, delete on public.reviews to authenticated;

alter table public.reviews enable row level security;

drop policy if exists "Public read approved reviews" on public.reviews;
drop policy if exists "Public submit reviews" on public.reviews;
drop policy if exists "Authenticated update reviews" on public.reviews;
drop policy if exists "Authenticated delete reviews" on public.reviews;

create policy "Public read approved reviews"
  on public.reviews for select to anon, authenticated
  using (is_approved = true or auth.role() = 'authenticated');

create policy "Public submit reviews"
  on public.reviews for insert to anon, authenticated
  with check (is_approved = false);

create policy "Authenticated update reviews"
  on public.reviews for update to authenticated
  using (true) with check (true);

create policy "Authenticated delete reviews"
  on public.reviews for delete to authenticated
  using (true);`

const SOCIAL_PLATFORMS = [
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'x', label: 'X (Twitter)' },
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'globe', label: 'Website / Other' },
] as const

const PROJECT_CATEGORIES: readonly ProjectCategory[] = ['SaaS', 'Web', 'AI & Automation']

const inputClass =
  'w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-brand focus:outline-none'
const labelClass = 'mb-1.5 block font-mono text-[11px] tracking-[0.06em] text-muted uppercase'
const primaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:opacity-50'
const emeraldBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50'
const secondaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/25 hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50'

type ToastState = {
  id: number
  type: 'success' | 'error'
  message: string
} | null

type ProjectDraft = {
  id?: string
  title: string
  categoryLabel: string
  tagsInput: string
  tag: string
  badgeTone: 'brand' | 'neutral'
  role: string
  tagline: string
  problem: string
  solution: string
  solutionHighlight: string
  featuresInput: string
  impact: string
  techStackInput: string
  liveUrl: string
  liveLabel: string
  loomUrl: string
  videoLabel: string
  imageUrl: string
  sortOrder: number
}

function emptyProjectDraft(nextOrder: number, workMeta: WorkMetaContent): ProjectDraft {
  return {
    title: '',
    categoryLabel: 'Web / Custom App',
    tagsInput: 'Web',
    tag: 'Client Delivery',
    badgeTone: 'neutral',
    role: '',
    tagline: '',
    problem: '',
    solution: '',
    solutionHighlight: '',
    featuresInput: '',
    impact: '',
    techStackInput: '',
    liveUrl: '',
    liveLabel: workMeta.defaultLiveLabel || 'Live Site',
    loomUrl: '',
    videoLabel: workMeta.defaultVideoLabel || 'View Case Study',
    imageUrl: '',
    sortOrder: nextOrder,
  }
}

function projectToDraft(project: ProjectItem): ProjectDraft {
  const tags = project.tags.length > 0 ? project.tags : [project.filterTag || 'Web']
  return {
    id: project.id,
    title: project.title,
    categoryLabel: project.category,
    tagsInput: tags.join(', '),
    tag: project.status || project.badge,
    badgeTone: project.badgeTone,
    role: project.role,
    tagline: project.tagline || project.impact,
    problem: project.problem,
    solution: project.whatIBuilt || project.solution,
    solutionHighlight: project.solutionHighlight ?? '',
    featuresInput: (project.features ?? []).join('\n'),
    impact: project.impact,
    techStackInput: project.chips.join(', '),
    liveUrl: project.liveUrl ?? '',
    liveLabel: project.liveLabel,
    loomUrl: project.loomUrl,
    videoLabel: project.videoLabel,
    imageUrl: project.imageUrl ?? '',
    sortOrder: project.sortOrder,
  }
}

function formatDhakaDateTime(iso: string): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function isoToDhakaDateTimeLocal(iso: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const getPart = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const y = getPart('year')
  const m = getPart('month')
  const d = getPart('day')
  const h = getPart('hour') === '24' ? '00' : getPart('hour')
  const min = getPart('minute')
  return y && m && d && h && min ? `${y}-${m}-${d}T${h}:${min}` : ''
}

function dhakaDateTimeLocalToUtcIso(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const normalized = trimmed.length === 16 ? `${trimmed}:00+06:00` : `${trimmed}+06:00`
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

function AdminMonogram() {
  const [imgFailed, setImgFailed] = useState(false)
  if (imgFailed) {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink font-display text-[17px] font-extrabold tracking-[-0.04em] text-white">
        S
      </span>
    )
  }
  return (
    <img
      src="/logo.png"
      alt="Brand logo"
      onError={() => setImgFailed(true)}
      className="h-9 w-9 shrink-0 rounded-[10px] object-contain"
    />
  )
}

function IconSelectorField({
  value,
  onChange,
  onUploadError,
  onUploadSuccess,
}: {
  value: string
  onChange: (nextIcon: string) => void
  onUploadError: (msg: string) => void
  onUploadSuccess: (msg: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const isCustom = isCustomIconUrl(value)
  const selectValue = isCustom
    ? '__custom__'
    : PORTFOLIO_ICON_OPTIONS.find((opt) => opt.toLowerCase() === value.toLowerCase()) ?? 'Braces'

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'icons')
      onChange(publicUrl)
      onUploadSuccess('Icon uploaded. Click Save to apply.')
    } catch (err) {
      onUploadError(err instanceof Error ? err.message : 'Icon upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-ink"
          title={value}
        >
          {renderPortfolioIcon(value, 19, 'braces')}
        </span>
        <select
          value={selectValue}
          onChange={(e) => {
            const next = e.target.value
            onChange(next === '__custom__' ? (isCustom ? value : 'https://') : next)
          }}
          className={inputClass}
        >
          {PORTFOLIO_ICON_OPTIONS.map((iconName) => (
            <option key={iconName} value={iconName}>
              {iconName}
            </option>
          ))}
          <option value="__custom__">Custom Image / SVG URL</option>
        </select>
        <label
          title="Upload custom icon (PNG/SVG)"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-ink/25 hover:bg-paper"
        >
          {uploading ? <Loader2 size={15} className="animate-spin text-brand" /> : <Upload size={15} />}
          <input
            type="file"
            accept="image/*,.svg"
            disabled={uploading}
            onChange={handleFile}
            className="sr-only"
          />
        </label>
      </div>
      {isCustom && (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... (PNG or SVG icon URL)"
          className={inputClass}
        />
      )}
    </div>
  )
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Login form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  // Admin workspace state
  const [activeTab, setActiveTab] = useState<AdminTab>('Hero & About')
  const [dataLoading, setDataLoading] = useState(false)
  const [isSiteContentEmpty, setIsSiteContentEmpty] = useState(false)
  const [isProjectsEmpty, setIsProjectsEmpty] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [loadingDefaultProjects, setLoadingDefaultProjects] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)

  // Editable sections state
  const [siteMeta, setSiteMeta] = useState<SiteMetaContent>(DEFAULT_PORTFOLIO_DATA.siteMeta)
  const [seoSettings, setSeoSettings] = useState<SeoSettingsContent>(DEFAULT_PORTFOLIO_DATA.seoSettings)
  const [hero, setHero] = useState<HeroContent>(DEFAULT_PORTFOLIO_DATA.hero)
  const [workMeta, setWorkMeta] = useState<WorkMetaContent>(DEFAULT_PORTFOLIO_DATA.workMeta)
  const [process, setProcess] = useState<ProcessContent>(DEFAULT_PORTFOLIO_DATA.process)
  const [about, setAbout] = useState<AboutContent>(DEFAULT_PORTFOLIO_DATA.about)
  const [reviews, setReviews] = useState<ReviewsContent>(DEFAULT_PORTFOLIO_DATA.reviews)
  const [publicReviewsTableExists, setPublicReviewsTableExists] = useState(false)
  const [publicReviewRows, setPublicReviewRows] = useState<ReviewItem[]>([])
  const [leadsTableExists, setLeadsTableExists] = useState(false)
  const [leads, setLeads] = useState<LeadItem[]>([])
  const [bookings, setBookings] = useState<AdminBookingItem[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [bookingsError, setBookingsError] = useState('')
  const [bookingsLoadedOnce, setBookingsLoadedOnce] = useState(false)
  const [bookingFilter, setBookingFilter] = useState<'upcoming' | 'past'>('upcoming')
  const [cancelBookingTarget, setCancelBookingTarget] = useState<AdminBookingItem | null>(null)
  const [cancelReasonInput, setCancelReasonInput] = useState('')
  const [cancellingBooking, setCancellingBooking] = useState(false)
  const [rescheduleBookingTarget, setRescheduleBookingTarget] = useState<AdminBookingItem | null>(null)
  const [rescheduleDateTimeInput, setRescheduleDateTimeInput] = useState('')
  const [rescheduleReasonInput, setRescheduleReasonInput] = useState('')
  const [reschedulingBooking, setReschedulingBooking] = useState(false)
  const [rescheduleModalError, setRescheduleModalError] = useState('')
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    tableExists: false,
    totalViews: 0,
    ctaClicks: 0,
    projectClicks: 0,
    topItems: [],
  })
  const [showTopBreakdown, setShowTopBreakdown] = useState(false)
  const [services, setServices] = useState<ServicesContent>(DEFAULT_PORTFOLIO_DATA.services)
  const [stack, setStack] = useState<StackContent>(DEFAULT_PORTFOLIO_DATA.stack)
  const [footer, setFooter] = useState<FooterContent>(DEFAULT_PORTFOLIO_DATA.footer)
  const [customSections, setCustomSections] = useState<CustomSection[]>(DEFAULT_PORTFOLIO_DATA.customSections)
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PORTFOLIO_DATA.projects)

  // Saving / uploading indicators
  const [savingHeroAbout, setSavingHeroAbout] = useState(false)
  const [uploadingHeadshot, setUploadingHeadshot] = useState(false)
  const [savingSeo, setSavingSeo] = useState(false)
  const [uploadingFavicon, setUploadingFavicon] = useState(false)
  const [uploadingOgImage, setUploadingOgImage] = useState(false)
  const [deletingSeoField, setDeletingSeoField] = useState<'faviconUrl' | 'ogImageUrl' | null>(null)
  const [savingWorkMeta, setSavingWorkMeta] = useState(false)
  const [savingProcess, setSavingProcess] = useState(false)
  const [savingServices, setSavingServices] = useState(false)
  const [savingStack, setSavingStack] = useState(false)
  const [savingReviews, setSavingReviews] = useState(false)
  const [savingCustomSections, setSavingCustomSections] = useState(false)
  const [savingFooter, setSavingFooter] = useState(false)
  const [importingBackup, setImportingBackup] = useState(false)
  const [filterTabsInput, setFilterTabsInput] = useState(DEFAULT_PORTFOLIO_DATA.workMeta.filterTabs.join(', '))

  // Projects CRUD state
  const [projectDraft, setProjectDraft] = useState<ProjectDraft | null>(null)
  const [savingProject, setSavingProject] = useState(false)
  const [uploadingProjectImage, setUploadingProjectImage] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [reordering, setReordering] = useState(false)

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now()
    setToast({ id, type, message })
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 3600)
  }, [])

  const loadAdminData = useCallback(async () => {
    setDataLoading(true)
    try {
      const [state, publicReviewsState, leadsState, analyticsSummary] = await Promise.all([
        fetchAdminPortfolioState(),
        fetchPublicReviewsForAdmin(),
        fetchLeadsForAdmin(),
        fetchAnalyticsSummary(30),
      ])
      const normalizedParagraphs = [...state.portfolio.about.paragraphs]
      while (normalizedParagraphs.length < 3) normalizedParagraphs.push('')

      setSiteMeta(state.portfolio.siteMeta)
      setSeoSettings(state.portfolio.seoSettings)
      setHero(state.portfolio.hero)
      setWorkMeta(state.portfolio.workMeta)
      setFilterTabsInput(state.portfolio.workMeta.filterTabs.join(', '))
      setProcess(state.portfolio.process)
      setAbout({ ...state.portfolio.about, paragraphs: normalizedParagraphs })
      setReviews({
        ...state.portfolio.reviews,
        items: state.portfolio.reviews.items.filter((item) => item.source !== 'public'),
      })
      setPublicReviewsTableExists(publicReviewsState.tableExists)
      setPublicReviewRows(publicReviewsState.rows)
      setLeadsTableExists(leadsState.tableExists)
      setLeads(leadsState.rows)
      setAnalytics(analyticsSummary)
      setServices(state.portfolio.services)
      setStack(state.portfolio.stack)
      setFooter(state.portfolio.footer)
      setCustomSections(state.portfolio.customSections)
      setProjects(state.portfolio.projects)
      setIsSiteContentEmpty(state.isSiteContentEmpty)
      setIsProjectsEmpty(state.isProjectsEmpty)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load Supabase data.'
      showToast('error', message)
    } finally {
      setDataLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    document.title = 'Admin — Md Sabbir Hossan'
  }, [])

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }

    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setAuthLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (session) {
      loadAdminData()
    }
  }, [session, loadAdminData])

  const loadBookings = useCallback(async () => {
    if (!session?.access_token) return
    setBookingsLoading(true)
    setBookingsError('')
    try {
      const items = await fetchAdminBookings(session.access_token)
      setBookings(items)
    } catch (err) {
      setBookingsError(err instanceof Error ? err.message : 'Failed to load Cal.com bookings.')
    } finally {
      setBookingsLoading(false)
      setBookingsLoadedOnce(true)
    }
  }, [session?.access_token])

  useEffect(() => {
    if (activeTab === 'Bookings' && session && !bookingsLoadedOnce && !bookingsLoading) {
      loadBookings()
    }
  }, [activeTab, session, bookingsLoadedOnce, bookingsLoading, loadBookings])

  const openCancelBookingModal = (booking: AdminBookingItem) => {
    setCancelBookingTarget(booking)
    setCancelReasonInput('')
  }

  const openRescheduleBookingModal = (booking: AdminBookingItem) => {
    setRescheduleBookingTarget(booking)
    setRescheduleDateTimeInput(isoToDhakaDateTimeLocal(booking.startTime))
    setRescheduleReasonInput('')
    setRescheduleModalError('')
  }

  const handleConfirmCancelBooking = async (e: FormEvent) => {
    e.preventDefault()
    if (!cancelBookingTarget || !session?.access_token) return
    setCancellingBooking(true)
    try {
      const targetUid = cancelBookingTarget.uid || cancelBookingTarget.id
      await cancelAdminBooking(session.access_token, targetUid, cancelReasonInput)
      showToast('success', `Cancelled booking with ${cancelBookingTarget.clientName}.`)
      setCancelBookingTarget(null)
      setCancelReasonInput('')
      await loadBookings()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to cancel booking.')
    } finally {
      setCancellingBooking(false)
    }
  }

  const handleConfirmRescheduleBooking = async (e: FormEvent) => {
    e.preventDefault()
    if (!rescheduleBookingTarget || !session?.access_token) return
    const utcIso = dhakaDateTimeLocalToUtcIso(rescheduleDateTimeInput)
    if (!utcIso) {
      setRescheduleModalError('Please choose a valid date and time in Asia/Dhaka timezone.')
      return
    }

    setReschedulingBooking(true)
    setRescheduleModalError('')
    try {
      const targetUid = rescheduleBookingTarget.uid || rescheduleBookingTarget.id
      await rescheduleAdminBooking(session.access_token, targetUid, utcIso, rescheduleReasonInput)
      showToast('success', `Rescheduled booking with ${rescheduleBookingTarget.clientName}.`)
      setRescheduleBookingTarget(null)
      setRescheduleReasonInput('')
      await loadBookings()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reschedule booking.'
      setRescheduleModalError(msg)
      showToast('error', msg)
    } finally {
      setReschedulingBooking(false)
    }
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setLoginError('')
    setSigningIn(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        setLoginError(error.message)
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setSigningIn(false)
    }
  }

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setPassword('')
  }

  const handleSeedInitialData = async () => {
    setSeeding(true)
    try {
      await seedInitialPortfolioData()
      await loadAdminData()
      showToast('success', 'Default portfolio content & projects seeded to Supabase.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to seed initial data.')
    } finally {
      setSeeding(false)
    }
  }

  const handleLoadDefaultProjects = async () => {
    setLoadingDefaultProjects(true)
    try {
      await seedDefaultProjects()
      await loadAdminData()
      showToast('success', 'Default projects loaded into Supabase database.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load default projects.')
    } finally {
      setLoadingDefaultProjects(false)
    }
  }

  const handleHeadshotUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploadingHeadshot(true)
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'headshots')
      const updatedAbout: AboutContent = {
        ...about,
        paragraphs: about.paragraphs.map((p) => p.trim()).filter(Boolean),
        headshotUrl: publicUrl,
      }
      setAbout((prev) => ({ ...prev, headshotUrl: publicUrl }))
      setFooter((prev) => ({ ...prev, headshotUrl: publicUrl }))
      await upsertSiteContentSection('about', updatedAbout)
      setIsSiteContentEmpty(false)
      showToast('success', 'Headshot uploaded and published!')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Headshot upload failed.')
    } finally {
      setUploadingHeadshot(false)
    }
  }

  const handleSaveHeroAbout = async (e: FormEvent) => {
    e.preventDefault()
    setSavingHeroAbout(true)
    try {
      const cleanedAbout: AboutContent = {
        ...about,
        paragraphs: about.paragraphs.map((p) => p.trim()).filter(Boolean),
      }
      await Promise.all([
        upsertSiteContentSection('site_meta', siteMeta),
        upsertSiteContentSection('hero', hero),
        upsertSiteContentSection('about', cleanedAbout),
      ])
      setIsSiteContentEmpty(false)
      showToast('success', 'Branding, Hero & About saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save Hero & About.')
    } finally {
      setSavingHeroAbout(false)
    }
  }

  const handleProjectImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !projectDraft) return

    setUploadingProjectImage(true)
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'projects')
      setProjectDraft((prev) => (prev ? { ...prev, imageUrl: publicUrl } : prev))
      showToast('success', 'Preview image uploaded.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Preview image upload failed.')
    } finally {
      setUploadingProjectImage(false)
    }
  }

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault()
    if (!projectDraft) return
    if (!projectDraft.title.trim()) {
      showToast('error', 'Project title is required.')
      return
    }

    setSavingProject(true)
    try {
      const chips = projectDraft.techStackInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
      const tags = projectDraft.tagsInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
      const resolvedTags = tags.length > 0 ? tags : ['Web']
      const features = projectDraft.featuresInput
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
      const resolvedTagline = projectDraft.tagline.trim() || projectDraft.impact.trim()
      const resolvedCategoryLabel = projectDraft.categoryLabel.trim() || resolvedTags[0]

      const payload = toProjectPayload(
        {
          title: projectDraft.title,
          badge: projectDraft.tag,
          status: projectDraft.tag,
          badgeTone: projectDraft.badgeTone,
          role: projectDraft.role || resolvedCategoryLabel,
          category: resolvedTags[0],
          filterTag: resolvedTags[0],
          tags: resolvedTags,
          tagline: resolvedTagline,
          problem: projectDraft.problem,
          solution: projectDraft.solution,
          whatIBuilt: projectDraft.solution,
          features,
          architecture: [],
          keyImpact: [],
          solutionHighlight: projectDraft.solutionHighlight,
          impact: resolvedTagline,
          videoLabel: projectDraft.videoLabel.trim() || workMeta.defaultVideoLabel,
          liveLabel: projectDraft.liveLabel.trim() || workMeta.defaultLiveLabel,
          loomUrl: projectDraft.loomUrl,
          imageUrl: projectDraft.imageUrl,
          chips,
          liveUrl: projectDraft.liveUrl,
          sortOrder: projectDraft.sortOrder,
        },
        projectDraft.sortOrder,
      )

      let savedProject: ProjectItem
      if (projectDraft.id) {
        const updated = await updateProjectRow(projectDraft.id, payload)
        savedProject = updated
        showToast('success', `Updated "${updated.title}".`)
      } else {
        const created = await createProjectRow(payload)
        savedProject = created
        showToast('success', `Added "${created.title}".`)
      }

      const nextWorkMeta: WorkMetaContent = {
        ...workMeta,
        hideEmptyProjectsFallback: false,
        projectOverrides: {
          ...workMeta.projectOverrides,
          [savedProject.id]: {
            videoLabel: projectDraft.videoLabel.trim() || undefined,
            liveLabel: projectDraft.liveLabel.trim() || undefined,
            badgeTone: projectDraft.badgeTone,
            solutionHighlight: projectDraft.solutionHighlight.trim() || undefined,
            status: projectDraft.tag.trim() || undefined,
            filterTag: resolvedTags[0],
            categoryLabel: resolvedCategoryLabel,
            tagline: resolvedTagline || undefined,
            whatIBuilt: projectDraft.solution.trim() || undefined,
            features: features.length > 0 ? features : undefined,
          },
        },
      }
      await upsertSiteContentSection('work', nextWorkMeta)
      setWorkMeta(nextWorkMeta)

      const mergedSaved: ProjectItem = {
        ...savedProject,
        status: projectDraft.tag.trim() || savedProject.status,
        badge: projectDraft.tag.trim() || savedProject.badge,
        category: resolvedCategoryLabel,
        filterTag: resolvedTags[0],
        tagline: resolvedTagline,
        whatIBuilt: projectDraft.solution,
        features,
        videoLabel: projectDraft.videoLabel.trim() || workMeta.defaultVideoLabel,
        liveLabel: projectDraft.liveLabel.trim() || workMeta.defaultLiveLabel,
        badgeTone: projectDraft.badgeTone,
        solutionHighlight: projectDraft.solutionHighlight.trim() || undefined,
      }

      setProjects((prev) => {
        const exists = prev.some((item) => item.id === mergedSaved.id)
        const nextList = exists
          ? prev.map((item) => (item.id === mergedSaved.id ? mergedSaved : item))
          : [...prev, mergedSaved]
        return nextList.sort((a, b) => a.sortOrder - b.sortOrder)
      })
      setIsProjectsEmpty(false)

      setProjectDraft(null)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save project.')
    } finally {
      setSavingProject(false)
    }
  }

  const handleDeleteProject = async (id: string) => {
    setDeletingId(id)
    try {
      await deleteProjectRow(id)
      const remaining = projects.filter((p) => p.id !== id).map((p, idx) => ({ ...p, sortOrder: idx + 1 }))
      setProjects(remaining)
      setIsProjectsEmpty(remaining.length === 0)
      if (remaining.length > 0) {
        await persistProjectOrder(remaining)
      }
      if (remaining.length === 0) {
        const nextWorkMeta: WorkMetaContent = { ...workMeta, hideEmptyProjectsFallback: true }
        await upsertSiteContentSection('work', nextWorkMeta)
        setWorkMeta(nextWorkMeta)
      }
      setConfirmDeleteId(null)
      if (projectDraft?.id === id) setProjectDraft(null)
      showToast('success', 'Project deleted.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete project.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= projects.length) return

    const reordered = [...projects]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    const withOrder = reordered.map((item, idx) => ({ ...item, sortOrder: idx + 1 }))

    setProjects(withOrder)
    setReordering(true)
    try {
      await persistProjectOrder(withOrder)
      showToast('success', 'Project order updated.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reorder projects.')
      loadAdminData()
    } finally {
      setReordering(false)
    }
  }

  const handleSaveWorkMeta = async (e: FormEvent) => {
    e.preventDefault()
    setSavingWorkMeta(true)
    try {
      const parsedTabs = filterTabsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
      const nextWorkMeta: WorkMetaContent = {
        ...workMeta,
        filterTabs: parsedTabs.length > 0 ? parsedTabs : DEFAULT_PORTFOLIO_DATA.workMeta.filterTabs,
      }
      await upsertSiteContentSection('work', nextWorkMeta)
      setWorkMeta(nextWorkMeta)
      setIsSiteContentEmpty(false)
      showToast('success', 'Work heading & button settings saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save work settings.')
    } finally {
      setSavingWorkMeta(false)
    }
  }

  const handleSaveReviews = async (e: FormEvent) => {
    e.preventDefault()
    setSavingReviews(true)
    try {
      const cleaned: ReviewsContent = {
        ...reviews,
        items: reviews.items
          .map((item) => ({
            ...item,
            author: item.author.trim(),
            role: item.role.trim() || 'Client',
            quote: item.quote.trim(),
          }))
          .filter((item) => item.author && item.quote),
      }
      await upsertSiteContentSection('reviews', cleaned)
      setReviews(cleaned)
      setIsSiteContentEmpty(false)
      showToast('success', 'Reviews saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save reviews.')
    } finally {
      setSavingReviews(false)
    }
  }

  const handleTogglePublicReview = async (id: string, nextApproved: boolean) => {
    try {
      await setPublicReviewApproval(id, nextApproved)
      setPublicReviewRows((prev) => prev.map((r) => (r.id === id ? { ...r, approved: nextApproved } : r)))
      showToast('success', nextApproved ? 'Review approved and published.' : 'Review hidden from public site.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update review.')
    }
  }

  const handleDeletePublicReview = async (id: string) => {
    try {
      await deletePublicReviewRow(id)
      setPublicReviewRows((prev) => prev.filter((r) => r.id !== id))
      showToast('success', 'Visitor review deleted.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete review.')
    }
  }

  const handleSaveProcess = async (e: FormEvent) => {
    e.preventDefault()
    setSavingProcess(true)
    try {
      await upsertSiteContentSection('process', process)
      setIsSiteContentEmpty(false)
      showToast('success', 'Process section saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save process section.')
    } finally {
      setSavingProcess(false)
    }
  }

  const handleSaveCustomSections = async (e: FormEvent) => {
    e.preventDefault()
    setSavingCustomSections(true)
    try {
      await upsertSiteContentSection('custom_sections', { sections: customSections })
      setIsSiteContentEmpty(false)
      showToast('success', 'Custom sections saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save custom sections.')
    } finally {
      setSavingCustomSections(false)
    }
  }

  const handleSaveSeoSettings = async (e: FormEvent) => {
    e.preventDefault()
    setSavingSeo(true)
    try {
      await upsertSiteContentSection('seo_settings', seoSettings)
      setIsSiteContentEmpty(false)
      showToast('success', 'SEO & general site settings saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save SEO settings.')
    } finally {
      setSavingSeo(false)
    }
  }

  const handleSeoAssetUpload = async (e: ChangeEvent<HTMLInputElement>, field: 'faviconUrl' | 'ogImageUrl') => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (field === 'faviconUrl') setUploadingFavicon(true)
    else setUploadingOgImage(true)
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'seo')
      const nextSettings: SeoSettingsContent = { ...seoSettings, [field]: publicUrl }
      setSeoSettings(nextSettings)
      await upsertSiteContentSection('seo_settings', nextSettings)
      setIsSiteContentEmpty(false)
      showToast('success', field === 'faviconUrl' ? 'Favicon uploaded and saved.' : 'OG share image uploaded and saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Asset upload failed.')
    } finally {
      setUploadingFavicon(false)
      setUploadingOgImage(false)
    }
  }

  const handleSeoAssetDelete = async (field: 'faviconUrl' | 'ogImageUrl') => {
    const previousUrl = seoSettings[field]
    if (!previousUrl) return

    setDeletingSeoField(field)
    try {
      await deletePortfolioAssetByUrl(previousUrl)
      const nextSettings: SeoSettingsContent = { ...seoSettings, [field]: '' }
      setSeoSettings(nextSettings)
      await upsertSiteContentSection('seo_settings', nextSettings)
      setIsSiteContentEmpty(false)
      showToast('success', field === 'faviconUrl' ? 'Favicon removed.' : 'OG share image removed.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to remove asset.')
    } finally {
      setDeletingSeoField(null)
    }
  }

  const handleLeadStatusChange = async (id: string, nextStatus: LeadStatus) => {
    try {
      await updateLeadStatus(id, nextStatus)
      setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, status: nextStatus } : lead)))
      showToast('success', `Lead marked as ${nextStatus}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update lead status.')
    }
  }

  const handleDeleteLead = async (id: string) => {
    try {
      await deleteLeadRow(id)
      setLeads((prev) => prev.filter((lead) => lead.id !== id))
      showToast('success', 'Lead deleted.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete lead.')
    }
  }

  const handleExportBackup = () => {
    const backup: PortfolioData = {
      siteMeta,
      seoSettings,
      hero,
      workMeta,
      process,
      services,
      stack,
      about: { ...about, paragraphs: about.paragraphs.map((p) => p.trim()).filter(Boolean) },
      reviews,
      footer,
      customSections,
      projects,
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('success', 'Backup JSON downloaded.')
  }

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setImportingBackup(true)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as Partial<PortfolioData>
      if (!parsed || typeof parsed !== 'object' || !parsed.hero || !parsed.footer) {
        throw new Error('Invalid backup JSON format.')
      }
      const merged: PortfolioData = {
        siteMeta: parsed.siteMeta ?? siteMeta,
        seoSettings: parsed.seoSettings ?? seoSettings,
        hero: parsed.hero ?? hero,
        workMeta: parsed.workMeta ?? workMeta,
        process: parsed.process ?? process,
        services: parsed.services ?? services,
        stack: parsed.stack ?? stack,
        about: parsed.about ?? about,
        reviews: parsed.reviews ?? reviews,
        footer: parsed.footer ?? footer,
        customSections: Array.isArray(parsed.customSections) ? parsed.customSections : customSections,
        projects,
      }
      await importPortfolioBackup(merged)
      await loadAdminData()
      showToast('success', 'Site sections restored from backup JSON.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to import backup JSON.')
    } finally {
      setImportingBackup(false)
    }
  }

  const handleSaveServices = async (e: FormEvent) => {
    e.preventDefault()
    setSavingServices(true)
    try {
      await upsertSiteContentSection('services', services)
      setIsSiteContentEmpty(false)
      showToast('success', 'Services saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save services.')
    } finally {
      setSavingServices(false)
    }
  }

  const handleSaveStack = async (e: FormEvent) => {
    e.preventDefault()
    setSavingStack(true)
    try {
      await upsertSiteContentSection('stack', stack)
      setIsSiteContentEmpty(false)
      showToast('success', 'Tech stack saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save tech stack.')
    } finally {
      setSavingStack(false)
    }
  }

  const handleSaveFooter = async (e: FormEvent) => {
    e.preventDefault()
    setSavingFooter(true)
    try {
      const cleanedLinks = footer.socialLinks
        .map((link, idx) => ({
          ...link,
          id: link.id || `${link.platform}-${idx}`,
          label: link.label.trim() || 'Link',
          url: link.url.trim(),
        }))
        .filter((link) => link.url.length > 0)

      const findPlatformUrl = (platform: string, fallback: string) =>
        cleanedLinks.find((link) => link.platform.toLowerCase() === platform)?.url || fallback

      const payload: FooterContent = {
        ...footer,
        socialLinks: cleanedLinks,
        githubUrl: findPlatformUrl('github', footer.githubUrl),
        linkedinUrl: findPlatformUrl('linkedin', footer.linkedinUrl),
        headshotUrl: about.headshotUrl || footer.headshotUrl,
      }

      await upsertSiteContentSection('footer', payload)
      setFooter(payload)
      setIsSiteContentEmpty(false)
      showToast('success', 'Footer & contact links saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save footer & contact links.')
    } finally {
      setSavingFooter(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-5">
        <div className="flex items-center gap-3 rounded-full border border-line bg-white px-5 py-3 text-sm font-medium text-ink shadow-sm">
          <Loader2 size={16} className="animate-spin text-brand" />
          Checking session...
        </div>
      </div>
    )
  }

  if (!isSupabaseConfigured || !supabase) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-5 py-12">
        <div className="w-full max-w-[480px] rounded-3xl border border-line bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-tint text-brand">
            <Database size={22} />
          </div>
          <h1 className="mt-5 text-2xl">Supabase Not Configured</h1>
          <p className="mt-3 text-sm text-body">
            Add <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">VITE_SUPABASE_URL</code> and{' '}
            <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">.env</code> file to enable the Admin Panel.
          </p>
          <a href="/" className={`${primaryBtnClass} mt-6`}>
            View Live Site
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px] rounded-3xl border border-line bg-white p-7 md:p-9"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AdminMonogram />
              <span className="font-display text-lg font-bold tracking-[-0.03em] text-ink">Sabbir.</span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 font-mono text-[10.5px] tracking-[0.06em] text-brand-deep uppercase">
              <Lock size={11} />
              Admin
            </span>
          </div>

          <h1 className="mt-7 text-[26px] leading-tight">Sign in to Admin</h1>
          <p className="mt-2 text-sm text-body">Enter your Supabase admin email and password to manage portfolio content.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelClass}>
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className={labelClass}>
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className={inputClass}
              />
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button type="submit" disabled={signingIn} className={`${primaryBtnClass} w-full py-3`}>
              {signingIn ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-line pt-4 text-center">
            <a href="/" className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-ink">
              View Live Site
              <ArrowUpRight size={13} />
            </a>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper pb-20">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] w-full max-w-[1188px] items-center justify-between gap-4 px-5 md:px-6">
          <div className="flex items-center gap-3">
            <AdminMonogram />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-[-0.03em] text-ink">Portfolio Admin</span>
                <span className="hidden rounded-full bg-brand-tint px-2.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-brand-deep uppercase sm:inline-block">
                  Live CMS
                </span>
              </div>
              <p className="hidden font-mono text-[11px] text-muted sm:block">{session.user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a href="/" target="_blank" rel="noreferrer" className={secondaryBtnClass}>
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Live Site</span>
              <ArrowUpRight size={15} />
            </a>
            <button type="button" onClick={handleLogout} className={secondaryBtnClass}>
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1188px] px-5 pt-8 md:px-6 md:pt-10">
        {/* One-click Seed Initial Data banner (visible only when site_content is empty) */}
        <AnimatePresence>
          {isSiteContentEmpty && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-brand/25 bg-brand-tint p-6 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono text-[11px] tracking-[0.1em] text-brand-deep uppercase">First-Time Setup</p>
                <h2 className="mt-1 text-xl text-ink">Your database is empty</h2>
                <p className="mt-1 max-w-[640px] text-sm text-brand-deep/80">
                  Push the default Hero, Services, Stack, About, Footer content and 2 starter projects into Supabase so you can edit them right away.
                </p>
              </div>
              <button type="button" onClick={handleSeedInitialData} disabled={seeding} className={`${emeraldBtnClass} shrink-0`}>
                {seeding ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Seeding...
                  </>
                ) : (
                  <>
                    <Database size={16} />
                    Seed Initial Data
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Overview & Click Stats Bar */}
        {(() => {
          const unreadLeadsCount = leads.filter((l) => l.status === 'New').length
          const maxItemCount = Math.max(1, ...analytics.topItems.map((it) => it.count))
          return (
            <section className="mb-8 rounded-3xl border border-line bg-white p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-tint text-brand">
                    <BarChart3 size={16} />
                  </span>
                  <div>
                    <h2 className="text-base leading-tight">Overview &amp; Click Stats</h2>
                    <p className="font-mono text-[11px] text-muted">Last 30 days</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTopBreakdown((prev) => !prev)}
                    className={secondaryBtnClass}
                  >
                    {showTopBreakdown ? 'Hide Breakdown' : 'Top Clicks'}
                  </button>
                  <button
                    type="button"
                    onClick={loadAdminData}
                    disabled={dataLoading}
                    aria-label="Refresh stats"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-paper disabled:opacity-50"
                  >
                    <RefreshCw size={14} className={dataLoading ? 'animate-spin' : ''} />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[11px] uppercase">Total Views</span>
                    <Eye size={14} />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-ink">{analytics.totalViews}</p>
                </div>

                <div className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[11px] uppercase">CTA Clicks</span>
                    <MousePointerClick size={14} />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-ink">{analytics.ctaClicks}</p>
                </div>

                <div className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[11px] uppercase">Project Clicks</span>
                    <ArrowUpRight size={14} />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-ink">{analytics.projectClicks}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('Leads Inbox')}
                  className="rounded-2xl border border-line bg-paper p-4 text-left transition-colors hover:border-ink/20"
                >
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[11px] uppercase">Unread Leads</span>
                    <Inbox size={14} className={unreadLeadsCount > 0 ? 'text-brand' : ''} />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                    {unreadLeadsCount}
                    {unreadLeadsCount > 0 && (
                      <span className="ml-2 rounded-full bg-brand-tint px-2 py-0.5 align-middle font-mono text-[10px] font-medium text-brand-deep">
                        New
                      </span>
                    )}
                  </p>
                </button>
              </div>

              {showTopBreakdown && (
                <div className="mt-4 border-t border-line pt-4">
                  {!analytics.tableExists ? (
                    <p className="text-xs text-muted">
                      Analytics table is not created yet. Open the <strong>Leads Inbox</strong> tab to copy the setup SQL for{' '}
                      <code className="rounded bg-paper px-1 py-0.5 font-mono text-[11px] text-ink">leads</code> &amp;{' '}
                      <code className="rounded bg-paper px-1 py-0.5 font-mono text-[11px] text-ink">analytics_events</code>.
                    </p>
                  ) : analytics.topItems.length === 0 ? (
                    <p className="text-xs text-muted">No button or project clicks logged in the last 30 days yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      <p className="font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                        Top Clicked Buttons &amp; Projects (30d)
                      </p>
                      {analytics.topItems.map((item) => (
                        <div key={`${item.eventType}-${item.label}`} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-ink">{item.label}</span>
                            <span className="font-mono text-muted">{item.count}</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper">
                            <div
                              className="h-full rounded-full bg-brand transition-all"
                              style={{ width: `${Math.max(8, Math.round((item.count / maxItemCount) * 100))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          )
        })()}

        {/* Admin Tabs */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="inline-flex max-w-full flex-wrap gap-1 rounded-full border border-line bg-white p-1 shadow-[0_1px_2px_rgba(17,22,20,0.04)]">
            {ADMIN_TABS.map((tab) => {
              const isActive = tab === activeTab
              const unreadCount = tab === 'Leads Inbox' ? leads.filter((l) => l.status === 'New').length : 0
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'text-white' : 'text-body hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-tab"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative inline-flex items-center gap-1.5">
                    {tab}
                    {unreadCount > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                          isActive ? 'bg-brand text-white' : 'bg-brand-tint text-brand-deep'
                        }`}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>

          {dataLoading && (
            <span className="inline-flex items-center gap-2 font-mono text-xs text-muted">
              <Loader2 size={14} className="animate-spin text-brand" />
              Syncing with Supabase...
            </span>
          )}
        </div>

        {/* Tab 1: Hero & About */}
        {activeTab === 'Hero & About' && (
          <form onSubmit={handleSaveHeroAbout} className="mt-8 space-y-6">
            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Identity</p>
                  <h2 className="mt-1 text-2xl">Site Branding &amp; Tab Title</h2>
                </div>
                <button type="submit" disabled={savingHeroAbout || uploadingHeadshot} className={primaryBtnClass}>
                  {savingHeroAbout ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save Hero &amp; About
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-[120px_220px_1fr]">
                <div>
                  <label className={labelClass}>Monogram</label>
                  <input
                    type="text"
                    maxLength={3}
                    value={siteMeta.monogram}
                    onChange={(e) => setSiteMeta((prev) => ({ ...prev, monogram: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Brand Name</label>
                  <input
                    type="text"
                    value={siteMeta.brandName}
                    onChange={(e) => setSiteMeta((prev) => ({ ...prev, brandName: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Browser Tab Title</label>
                  <input
                    type="text"
                    value={siteMeta.siteTitle}
                    onChange={(e) => setSiteMeta((prev) => ({ ...prev, siteTitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Section 01</p>
                  <h2 className="mt-1 text-2xl">Hero Section</h2>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelClass}>Eyebrow Badge</label>
                  <input
                    type="text"
                    value={hero.eyebrow}
                    onChange={(e) => setHero((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Headline</label>
                  <textarea
                    rows={2}
                    value={hero.headline}
                    onChange={(e) => setHero((prev) => ({ ...prev, headline: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Subheadline</label>
                  <textarea
                    rows={3}
                    value={hero.subtitle}
                    onChange={(e) => setHero((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Subheadline Bold Highlight (Optional)</label>
                  <input
                    type="text"
                    value={hero.subtitleHighlight}
                    onChange={(e) => setHero((prev) => ({ ...prev, subtitleHighlight: e.target.value }))}
                    placeholder="e.g. business-first mindset"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Location / Tagline</label>
                  <input
                    type="text"
                    value={hero.locationText}
                    onChange={(e) => setHero((prev) => ({ ...prev, locationText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Primary CTA Label</label>
                  <input
                    type="text"
                    value={hero.primaryCtaText}
                    onChange={(e) => setHero((prev) => ({ ...prev, primaryCtaText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Primary CTA Link (Booking URL)</label>
                  <input
                    type="url"
                    value={hero.bookingUrl}
                    onChange={(e) => setHero((prev) => ({ ...prev, bookingUrl: e.target.value }))}
                    placeholder="https://cal.com/..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Secondary CTA Label</label>
                  <input
                    type="text"
                    value={hero.secondaryCtaText}
                    onChange={(e) => setHero((prev) => ({ ...prev, secondaryCtaText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Secondary CTA Link</label>
                  <input
                    type="text"
                    value={hero.secondaryCtaUrl}
                    onChange={(e) => setHero((prev) => ({ ...prev, secondaryCtaUrl: e.target.value }))}
                    placeholder="#work"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="border-b border-line pb-5">
                <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Section 02</p>
                <h2 className="mt-1 text-2xl">About &amp; Headshot</h2>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Eyebrow</label>
                      <input
                        type="text"
                        value={about.eyebrow}
                        onChange={(e) => setAbout((prev) => ({ ...prev, eyebrow: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Portrait Caption</label>
                      <input
                        type="text"
                        value={about.caption}
                        onChange={(e) => setAbout((prev) => ({ ...prev, caption: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>About Heading</label>
                    <input
                      type="text"
                      value={about.title}
                      onChange={(e) => setAbout((prev) => ({ ...prev, title: e.target.value }))}
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className={labelClass}>Bio Paragraphs ({about.paragraphs.length})</span>
                      <button
                        type="button"
                        onClick={() => setAbout((prev) => ({ ...prev, paragraphs: [...prev.paragraphs, ''] }))}
                        className={secondaryBtnClass}
                      >
                        <Plus size={14} />
                        Add Paragraph
                      </button>
                    </div>
                    {about.paragraphs.map((paragraph, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className={labelClass}>Paragraph {idx + 1}</label>
                          {about.paragraphs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setAbout((prev) => ({
                                  ...prev,
                                  paragraphs: prev.paragraphs.filter((_, i) => i !== idx),
                                }))
                              }
                              className="font-mono text-[11px] text-muted transition-colors hover:text-red-600"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          value={paragraph}
                          onChange={(e) => {
                            const next = [...about.paragraphs]
                            next[idx] = e.target.value
                            setAbout((prev) => ({ ...prev, paragraphs: next }))
                          }}
                          className={inputClass}
                        />
                      </div>
                    ))}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Bio Bold Highlight (Optional)</label>
                        <input
                          type="text"
                          value={about.bioHighlight}
                          onChange={(e) => setAbout((prev) => ({ ...prev, bioHighlight: e.target.value }))}
                          placeholder="e.g. TrueMargin Hub"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Portrait Alt Text</label>
                        <input
                          type="text"
                          value={about.headshotAlt}
                          onChange={(e) => setAbout((prev) => ({ ...prev, headshotAlt: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Headshot Image (`portfolio-assets`)</label>
                  <div className="rounded-2xl border border-line bg-paper p-4">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-line bg-[#EFEDE8]">
                      {about.headshotUrl ? (
                        <img src={about.headshotUrl} alt={about.headshotAlt} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-end">
                          <User size={132} strokeWidth={1} className="-mb-4 text-[#D9D6CF]" />
                          <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-1 font-mono text-[10px] text-muted">
                            No headshot uploaded
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <label className={`${secondaryBtnClass} cursor-pointer`}>
                        {uploadingHeadshot ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                        {uploadingHeadshot ? 'Uploading...' : 'Upload Headshot'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingHeadshot}
                          onChange={handleHeadshotUpload}
                          className="sr-only"
                        />
                      </label>
                      {about.headshotUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setAbout((prev) => ({ ...prev, headshotUrl: '' }))
                            setFooter((prev) => ({ ...prev, headshotUrl: '' }))
                          }}
                          className={secondaryBtnClass}
                        >
                          <X size={14} />
                          Clear
                        </button>
                      )}
                    </div>

                    <div className="mt-3">
                      <label className={labelClass}>Or Image URL</label>
                      <input
                        type="url"
                        value={about.headshotUrl}
                        onChange={(e) => {
                          const url = e.target.value
                          setAbout((prev) => ({ ...prev, headshotUrl: url }))
                          setFooter((prev) => ({ ...prev, headshotUrl: url }))
                        }}
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-line pt-5">
                <button type="submit" disabled={savingHeroAbout || uploadingHeadshot} className={primaryBtnClass}>
                  {savingHeroAbout ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save Hero &amp; About
                </button>
              </div>
            </section>
          </form>
        )}

        {/* Tab 2: Projects (Full CRUD) */}
        {activeTab === 'Projects' && (
          <div className="mt-8 space-y-6">
            <form onSubmit={handleSaveWorkMeta} className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Work Settings &amp; Buttons</p>
                  <h2 className="mt-1 text-2xl">Selected Work Header &amp; Filter Buttons</h2>
                </div>
                <button type="submit" disabled={savingWorkMeta} className={primaryBtnClass}>
                  {savingWorkMeta ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save Work Settings
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelClass}>Eyebrow</label>
                  <input
                    type="text"
                    value={workMeta.eyebrow}
                    onChange={(e) => setWorkMeta((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Title</label>
                  <input
                    type="text"
                    value={workMeta.title}
                    onChange={(e) => setWorkMeta((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>"All" Filter Button Label</label>
                  <input
                    type="text"
                    value={workMeta.allFilterLabel}
                    onChange={(e) => setWorkMeta((prev) => ({ ...prev, allFilterLabel: e.target.value }))}
                    placeholder="All"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Filter Buttons (Comma-Separated)</label>
                  <input
                    type="text"
                    value={filterTabsInput}
                    onChange={(e) => setFilterTabsInput(e.target.value)}
                    placeholder="SaaS, Web, Automation"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Default Walkthrough Button Text</label>
                  <input
                    type="text"
                    value={workMeta.defaultVideoLabel}
                    onChange={(e) => setWorkMeta((prev) => ({ ...prev, defaultVideoLabel: e.target.value }))}
                    placeholder="Watch Walkthrough (Loom)"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Default Live Link Text</label>
                  <input
                    type="text"
                    value={workMeta.defaultLiveLabel}
                    onChange={(e) => setWorkMeta((prev) => ({ ...prev, defaultLiveLabel: e.target.value }))}
                    placeholder="Visit Live Site"
                    className={inputClass}
                  />
                </div>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6 md:p-8">
              <div>
                <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Case Studies</p>
                <h2 className="mt-1 text-2xl">Projects ({projects.length})</h2>
                <p className="mt-1 text-sm text-body">Ordered by sort order on your public portfolio.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {(isProjectsEmpty || projects.length === 0) && (
                  <button
                    type="button"
                    onClick={handleLoadDefaultProjects}
                    disabled={loadingDefaultProjects}
                    className={emeraldBtnClass}
                  >
                    {loadingDefaultProjects ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
                    {loadingDefaultProjects ? 'Loading...' : 'Load Default Projects into Database'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setProjectDraft(emptyProjectDraft(projects.length + 1, workMeta))}
                  className={primaryBtnClass}
                >
                  <Plus size={16} />
                  Add Project
                </button>
              </div>
            </div>

            <AnimatePresence>
              {projectDraft && (
                <motion.form
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={handleSaveProject}
                  className="rounded-3xl border border-brand/30 bg-white p-6 shadow-sm md:p-8"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                    <h3 className="text-xl">{projectDraft.id ? `Edit: ${projectDraft.title}` : 'New Project'}</h3>
                    <button
                      type="button"
                      onClick={() => setProjectDraft(null)}
                      aria-label="Close editor"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:bg-paper"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className={labelClass}>Title *</label>
                      <input
                        type="text"
                        required
                        value={projectDraft.title}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, title: e.target.value } : prev))}
                        placeholder="TrueMargin Hub"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_110px]">
                      <div>
                        <label className={labelClass}>Categories / Filter Tabs</label>
                        <input
                          type="text"
                          value={projectDraft.tagsInput}
                          onChange={(e) =>
                            setProjectDraft((prev) => (prev ? { ...prev, tagsInput: e.target.value } : prev))
                          }
                          placeholder="SaaS, Web, Automation"
                          className={inputClass}
                        />
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {PROJECT_CATEGORIES.map((cat) => {
                            const currentTags = projectDraft.tagsInput
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                            const active = currentTags.includes(cat)
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  const next = active
                                    ? currentTags.filter((t) => t !== cat)
                                    : [...currentTags, cat]
                                  setProjectDraft((prev) =>
                                    prev ? { ...prev, tagsInput: (next.length > 0 ? next : [cat]).join(', ') } : prev,
                                  )
                                }}
                                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] transition-colors ${
                                  active
                                    ? 'border-ink bg-ink text-white'
                                    : 'border-line bg-paper text-body hover:border-ink/30'
                                }`}
                              >
                                {cat}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Sort Order</label>
                        <input
                          type="number"
                          min={1}
                          value={projectDraft.sortOrder}
                          onChange={(e) =>
                            setProjectDraft((prev) =>
                              prev ? { ...prev, sortOrder: Number(e.target.value) || 1 } : prev,
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_130px]">
                      <div>
                        <label className={labelClass}>Tag / Status Badge</label>
                        <input
                          type="text"
                          value={projectDraft.tag}
                          onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, tag: e.target.value } : prev))}
                          placeholder="LIVE SAAS PRODUCT"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Badge Style</label>
                        <select
                          value={projectDraft.badgeTone}
                          onChange={(e) =>
                            setProjectDraft((prev) =>
                              prev ? { ...prev, badgeTone: e.target.value as 'brand' | 'neutral' } : prev,
                            )
                          }
                          className={inputClass}
                        >
                          <option value="brand">Emerald</option>
                          <option value="neutral">Neutral</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Category Display Label</label>
                      <input
                        type="text"
                        value={projectDraft.categoryLabel}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, categoryLabel: e.target.value } : prev))}
                        placeholder="SaaS / Full-Stack"
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Tagline (2-line Card Summary)</label>
                      <input
                        type="text"
                        value={projectDraft.tagline}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, tagline: e.target.value } : prev))}
                        placeholder="Short unit-economics or value proposition summary"
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>The Problem</label>
                      <textarea
                        rows={2}
                        value={projectDraft.problem}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, problem: e.target.value } : prev))}
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>What I Built (Solution)</label>
                      <textarea
                        rows={2}
                        value={projectDraft.solution}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, solution: e.target.value } : prev))}
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Key Features (One Per Line, e.g. Feature Title: Description)</label>
                      <textarea
                        rows={4}
                        value={projectDraft.featuresInput}
                        onChange={(e) =>
                          setProjectDraft((prev) => (prev ? { ...prev, featuresInput: e.target.value } : prev))
                        }
                        placeholder="SKU & Historical COGS Registry: Track per-unit costs without corrupting past profit history."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Solution Bold Highlight (Optional)</label>
                      <input
                        type="text"
                        value={projectDraft.solutionHighlight}
                        onChange={(e) =>
                          setProjectDraft((prev) => (prev ? { ...prev, solutionHighlight: e.target.value } : prev))
                        }
                        placeholder="Exact phrase inside What I Built to bold"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Role / Subtitle (Optional)</label>
                      <input
                        type="text"
                        value={projectDraft.role}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, role: e.target.value } : prev))}
                        placeholder="Founder & Full-Stack Developer"
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Tech Stack (Comma-Separated)</label>
                      <input
                        type="text"
                        value={projectDraft.techStackInput}
                        onChange={(e) =>
                          setProjectDraft((prev) => (prev ? { ...prev, techStackInput: e.target.value } : prev))
                        }
                        placeholder="Next.js, React, Supabase, Vercel"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Live URL</label>
                      <input
                        type="url"
                        value={projectDraft.liveUrl}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, liveUrl: e.target.value } : prev))}
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Live Button Label</label>
                      <input
                        type="text"
                        value={projectDraft.liveLabel}
                        onChange={(e) =>
                          setProjectDraft((prev) => (prev ? { ...prev, liveLabel: e.target.value } : prev))
                        }
                        placeholder="Visit Live Site"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Loom Walkthrough URL</label>
                      <input
                        type="url"
                        value={projectDraft.loomUrl}
                        onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, loomUrl: e.target.value } : prev))}
                        placeholder="https://www.loom.com/share/..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Walkthrough Button Label</label>
                      <input
                        type="text"
                        value={projectDraft.videoLabel}
                        onChange={(e) =>
                          setProjectDraft((prev) => (prev ? { ...prev, videoLabel: e.target.value } : prev))
                        }
                        placeholder="Watch 90s Walkthrough (Loom)"
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Project Preview Image (`portfolio-assets`)</label>
                      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center">
                        <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-line bg-white sm:w-44">
                          {projectDraft.imageUrl ? (
                            <img src={projectDraft.imageUrl} alt={projectDraft.title || 'Preview'} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted">
                              <ImagePlus size={20} />
                              <span className="font-mono text-[10px]">Default mockup</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 space-y-3">
                          <div className="flex flex-wrap gap-2">
                            <label className={`${secondaryBtnClass} cursor-pointer`}>
                              {uploadingProjectImage ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                              {uploadingProjectImage ? 'Uploading...' : 'Upload Preview Image'}
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingProjectImage}
                                onChange={handleProjectImageUpload}
                                className="sr-only"
                              />
                            </label>
                            {projectDraft.imageUrl && (
                              <button
                                type="button"
                                onClick={() => setProjectDraft((prev) => (prev ? { ...prev, imageUrl: '' } : prev))}
                                className={secondaryBtnClass}
                              >
                                <X size={14} />
                                Clear
                              </button>
                            )}
                          </div>
                          <input
                            type="url"
                            value={projectDraft.imageUrl}
                            onChange={(e) => setProjectDraft((prev) => (prev ? { ...prev, imageUrl: e.target.value } : prev))}
                            placeholder="Or paste image URL (https://...)"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-line pt-5">
                    <button type="button" onClick={() => setProjectDraft(null)} className={secondaryBtnClass}>
                      Cancel
                    </button>
                    <button type="submit" disabled={savingProject || uploadingProjectImage} className={primaryBtnClass}>
                      {savingProject ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                      {projectDraft.id ? 'Update Project' : 'Create Project'}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {projects.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-white p-12 text-center">
                <p className="font-display text-lg text-ink">No projects in Supabase yet</p>
                <p className="mt-1 text-sm text-muted">
                  Load the 2 default starter projects into your database or click "Add Project" to create one from scratch.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleLoadDefaultProjects}
                    disabled={loadingDefaultProjects}
                    className={emeraldBtnClass}
                  >
                    {loadingDefaultProjects ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
                    {loadingDefaultProjects ? 'Loading...' : 'Load Default Projects into Database'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectDraft(emptyProjectDraft(1, workMeta))}
                    className={secondaryBtnClass}
                  >
                    <Plus size={16} />
                    Add Project
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((project, index) => (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between gap-5 rounded-3xl border border-line bg-white p-6 md:flex-row md:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <div className="hidden aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-paper sm:block">
                        {project.imageUrl ? (
                          <img src={project.imageUrl} alt={project.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-muted">
                            #{project.sortOrder}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-muted">#{index + 1}</span>
                          <h3 className="text-lg">{project.title}</h3>
                          <span className="rounded-full bg-brand-tint px-2.5 py-0.5 font-mono text-[10px] tracking-[0.05em] text-brand-deep">
                            {project.badge}
                          </span>
                          <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 font-mono text-[10px] text-body">
                            {project.category}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs text-muted">{project.role}</p>
                        {project.chips.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {project.chips.map((chip) => (
                              <span
                                key={chip}
                                className="rounded-full border border-line bg-paper px-2 py-0.5 font-mono text-[10.5px] text-body"
                              >
                                {chip}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={reordering || index === 0}
                        onClick={() => handleMoveProject(index, -1)}
                        aria-label={`Move ${project.title} up`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-paper disabled:opacity-35"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        disabled={reordering || index === projects.length - 1}
                        onClick={() => handleMoveProject(index, 1)}
                        aria-label={`Move ${project.title} down`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-paper disabled:opacity-35"
                      >
                        <ArrowDown size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setProjectDraft(projectToDraft(project))}
                        className={secondaryBtnClass}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      {confirmDeleteId === project.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === project.id}
                            onClick={() => handleDeleteProject(project.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                          >
                            {deletingId === project.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full border border-line bg-white px-3 py-2 text-xs font-medium text-ink hover:bg-paper"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Services & Stack */}
        {activeTab === 'Services & Stack' && (
          <div className="mt-8 space-y-6">
            <form onSubmit={handleSaveServices} className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Services</p>
                  <h2 className="mt-1 text-2xl">Service Cards</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setServices((prev) => ({
                        ...prev,
                        items: [
                          ...prev.items,
                          { icon: 'LayoutDashboard', title: 'New Service', body: '', tag: 'Custom Scope' },
                        ],
                      }))
                    }
                    className={secondaryBtnClass}
                  >
                    <Plus size={15} />
                    Add Service
                  </button>
                  <button type="submit" disabled={savingServices} className={primaryBtnClass}>
                    {savingServices ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    Save Services
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Section Eyebrow</label>
                  <input
                    type="text"
                    value={services.eyebrow}
                    onChange={(e) => setServices((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Title</label>
                  <input
                    type="text"
                    value={services.title}
                    onChange={(e) => setServices((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Subtitle</label>
                  <input
                    type="text"
                    value={services.subtitle}
                    onChange={(e) => setServices((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {services.items.map((item, idx) => (
                  <div key={idx} className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-5">
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-muted uppercase">Service {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setServices((prev) => ({
                              ...prev,
                              items: prev.items.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove service"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div>
                        <label className={labelClass}>Icon</label>
                        <IconSelectorField
                          value={item.icon}
                          onChange={(nextIcon) =>
                            setServices((prev) => ({
                              ...prev,
                              items: prev.items.map((s, i) => (i === idx ? { ...s, icon: nextIcon } : s)),
                            }))
                          }
                          onUploadError={(msg) => showToast('error', msg)}
                          onUploadSuccess={(msg) => showToast('success', msg)}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Title</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            setServices((prev) => ({
                              ...prev,
                              items: prev.items.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Description</label>
                        <textarea
                          rows={3}
                          value={item.body}
                          onChange={(e) =>
                            setServices((prev) => ({
                              ...prev,
                              items: prev.items.map((s, i) => (i === idx ? { ...s, body: e.target.value } : s)),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Pricing / Scope Tag</label>
                        <input
                          type="text"
                          value={item.tag}
                          onChange={(e) =>
                            setServices((prev) => ({
                              ...prev,
                              items: prev.items.map((s, i) => (i === idx ? { ...s, tag: e.target.value } : s)),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Custom CTA Link (Optional)</label>
                        <input
                          type="url"
                          value={item.ctaUrl ?? ''}
                          onChange={(e) =>
                            setServices((prev) => ({
                              ...prev,
                              items: prev.items.map((s, i) => (i === idx ? { ...s, ctaUrl: e.target.value } : s)),
                            }))
                          }
                          placeholder="Uses global booking URL if empty"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </form>

            <form onSubmit={handleSaveProcess} className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Process</p>
                  <h2 className="mt-1 text-2xl">Workflow Steps ("How I Work")</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setProcess((prev) => ({
                        ...prev,
                        steps: [
                          ...prev.steps,
                          {
                            n: String(prev.steps.length + 1).padStart(2, '0'),
                            icon: 'Rocket',
                            title: 'New Step',
                            body: '',
                          },
                        ],
                      }))
                    }
                    className={secondaryBtnClass}
                  >
                    <Plus size={15} />
                    Add Step
                  </button>
                  <button type="submit" disabled={savingProcess} className={primaryBtnClass}>
                    {savingProcess ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    Save Process
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Section Eyebrow</label>
                  <input
                    type="text"
                    value={process.eyebrow}
                    onChange={(e) => setProcess((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Title</label>
                  <input
                    type="text"
                    value={process.title}
                    onChange={(e) => setProcess((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Subtitle</label>
                  <input
                    type="text"
                    value={process.subtitle}
                    onChange={(e) => setProcess((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {process.steps.map((step, idx) => (
                  <div key={idx} className="space-y-3.5 rounded-2xl border border-line bg-paper p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-muted uppercase">Step {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setProcess((prev) => ({
                            ...prev,
                            steps: prev.steps.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove step"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-[80px_1fr] gap-2.5">
                      <div>
                        <label className={labelClass}>No.</label>
                        <input
                          type="text"
                          value={step.n}
                          onChange={(e) =>
                            setProcess((prev) => ({
                              ...prev,
                              steps: prev.steps.map((st, i) => (i === idx ? { ...st, n: e.target.value } : st)),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Title</label>
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) =>
                            setProcess((prev) => ({
                              ...prev,
                              steps: prev.steps.map((st, i) => (i === idx ? { ...st, title: e.target.value } : st)),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Icon</label>
                      <IconSelectorField
                        value={step.icon}
                        onChange={(nextIcon) =>
                          setProcess((prev) => ({
                            ...prev,
                            steps: prev.steps.map((st, i) => (i === idx ? { ...st, icon: nextIcon } : st)),
                          }))
                        }
                        onUploadError={(msg) => showToast('error', msg)}
                        onUploadSuccess={(msg) => showToast('success', msg)}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Description</label>
                      <textarea
                        rows={3}
                        value={step.body}
                        onChange={(e) =>
                          setProcess((prev) => ({
                            ...prev,
                            steps: prev.steps.map((st, i) => (i === idx ? { ...st, body: e.target.value } : st)),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </form>

            <form onSubmit={handleSaveStack} className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Tools &amp; Stack</p>
                  <h2 className="mt-1 text-2xl">Tech Stack Items</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setStack((prev) => ({
                        ...prev,
                        groups: [...prev.groups, { category: 'New Category', items: [] }],
                      }))
                    }
                    className={secondaryBtnClass}
                  >
                    <Plus size={15} />
                    Add Category
                  </button>
                  <button type="submit" disabled={savingStack} className={primaryBtnClass}>
                    {savingStack ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    Save Tech Stack
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Section Eyebrow</label>
                  <input
                    type="text"
                    value={stack.eyebrow}
                    onChange={(e) => setStack((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Title</label>
                  <input
                    type="text"
                    value={stack.title}
                    onChange={(e) => setStack((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {stack.groups.map((group, groupIdx) => (
                  <div key={groupIdx} className="rounded-2xl border border-line bg-paper p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Card Title</label>
                          <input
                            type="text"
                            value={group.category}
                            onChange={(e) =>
                              setStack((prev) => ({
                                ...prev,
                                groups: prev.groups.map((g, gi) =>
                                  gi === groupIdx ? { ...g, category: e.target.value } : g,
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Card Subtitle</label>
                          <input
                            type="text"
                            value={group.subtitle ?? ''}
                            onChange={(e) =>
                              setStack((prev) => ({
                                ...prev,
                                groups: prev.groups.map((g, gi) =>
                                  gi === groupIdx ? { ...g, subtitle: e.target.value } : g,
                                ),
                              }))
                            }
                            placeholder="1-line summary..."
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setStack((prev) => ({
                              ...prev,
                              groups: prev.groups.map((g, gi) =>
                                gi === groupIdx ? { ...g, items: [...g.items, { name: 'New Tool', icon: 'Braces' }] } : g,
                              ),
                            }))
                          }
                          className={secondaryBtnClass}
                        >
                          <Plus size={14} />
                          Add Tech Item
                        </button>
                        {stack.groups.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setStack((prev) => ({
                                ...prev,
                                groups: prev.groups.filter((_, gi) => gi !== groupIdx),
                              }))
                            }
                            aria-label={`Remove ${group.category}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((tech, itemIdx) => (
                        <div key={itemIdx} className="flex items-end gap-2 rounded-xl border border-line bg-white p-3">
                          <div className="flex-1 space-y-2">
                            <div>
                              <label className={labelClass}>Name</label>
                              <input
                                type="text"
                                value={tech.name}
                                onChange={(e) =>
                                  setStack((prev) => ({
                                    ...prev,
                                    groups: prev.groups.map((g, gi) =>
                                      gi === groupIdx
                                        ? {
                                            ...g,
                                            items: g.items.map((it, ii) =>
                                              ii === itemIdx ? { ...it, name: e.target.value } : it,
                                            ),
                                          }
                                        : g,
                                    ),
                                  }))
                                }
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Icon</label>
                              <IconSelectorField
                                value={tech.icon}
                                onChange={(nextIcon) =>
                                  setStack((prev) => ({
                                    ...prev,
                                    groups: prev.groups.map((g, gi) =>
                                      gi === groupIdx
                                        ? {
                                            ...g,
                                            items: g.items.map((it, ii) =>
                                              ii === itemIdx ? { ...it, icon: nextIcon } : it,
                                            ),
                                          }
                                        : g,
                                    ),
                                  }))
                                }
                                onUploadError={(msg) => showToast('error', msg)}
                                onUploadSuccess={(msg) => showToast('success', msg)}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setStack((prev) => ({
                                ...prev,
                                groups: prev.groups.map((g, gi) =>
                                  gi === groupIdx
                                    ? { ...g, items: g.items.filter((_, ii) => ii !== itemIdx) }
                                    : g,
                                ),
                              }))
                            }
                            aria-label={`Delete ${tech.name}`}
                            className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </form>

            <form onSubmit={handleSaveCustomSections} className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Extensible Blocks</p>
                  <h2 className="mt-1 text-2xl">Custom Sections ({customSections.length})</h2>
                  <p className="mt-1 text-sm text-body">
                    Add Testimonials, Stats/Results, FAQs, or custom cards anytime—rendered only when added.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCustomSections((prev) => [
                        ...prev,
                        {
                          id: `section-${Date.now()}`,
                          eyebrow: 'TESTIMONIALS',
                          title: 'What Clients Say',
                          subtitle: '',
                          layout: 'cards',
                          surface: 'white',
                          items: [
                            {
                              id: `item-${Date.now()}`,
                              title: 'Client Name',
                              subtitle: 'Founder, Company',
                              badge: 'Verified Client',
                              body: 'Write client feedback, metric, or FAQ answer here.',
                              url: '',
                            },
                          ],
                        },
                      ])
                    }
                    className={secondaryBtnClass}
                  >
                    <Plus size={15} />
                    Add Custom Section
                  </button>
                  <button type="submit" disabled={savingCustomSections} className={primaryBtnClass}>
                    {savingCustomSections ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    Save Custom Sections
                  </button>
                </div>
              </div>

              {customSections.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-line bg-paper p-8 text-center">
                  <p className="font-display text-base text-ink">No custom sections added yet</p>
                  <p className="mt-1 text-sm text-muted">
                    Click "Add Custom Section" whenever you want to expand your portfolio with Testimonials, Stats, or FAQs.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  {customSections.map((section, sIdx) => (
                    <div key={section.id} className="space-y-4 rounded-2xl border border-line bg-paper p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-xs text-brand uppercase">Custom Section {sIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setCustomSections((prev) => prev.filter((_, i) => i !== sIdx))}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={13} />
                          Remove Section
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label className={labelClass}>Eyebrow</label>
                          <input
                            type="text"
                            value={section.eyebrow}
                            onChange={(e) =>
                              setCustomSections((prev) =>
                                prev.map((sec, i) => (i === sIdx ? { ...sec, eyebrow: e.target.value } : sec)),
                              )
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Title</label>
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) =>
                              setCustomSections((prev) =>
                                prev.map((sec, i) => (i === sIdx ? { ...sec, title: e.target.value } : sec)),
                              )
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Layout</label>
                          <select
                            value={section.layout}
                            onChange={(e) =>
                              setCustomSections((prev) =>
                                prev.map((sec, i) =>
                                  i === sIdx ? { ...sec, layout: e.target.value as CustomSectionLayout } : sec,
                                ),
                              )
                            }
                            className={inputClass}
                          >
                            <option value="cards">3-Column Cards / Testimonials</option>
                            <option value="stats">Big Numbers / Stats</option>
                            <option value="faq">FAQ / Q&amp;A List</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>Background</label>
                          <select
                            value={section.surface}
                            onChange={(e) =>
                              setCustomSections((prev) =>
                                prev.map((sec, i) =>
                                  i === sIdx ? { ...sec, surface: e.target.value as 'paper' | 'white' } : sec,
                                ),
                              )
                            }
                            className={inputClass}
                          >
                            <option value="white">White</option>
                            <option value="paper">Warm Paper</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Subtitle (Optional)</label>
                        <input
                          type="text"
                          value={section.subtitle}
                          onChange={(e) =>
                            setCustomSections((prev) =>
                              prev.map((sec, i) => (i === sIdx ? { ...sec, subtitle: e.target.value } : sec)),
                            )
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <span className={labelClass}>Items ({section.items.length})</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCustomSections((prev) =>
                                prev.map((sec, i) =>
                                  i === sIdx
                                    ? {
                                        ...sec,
                                        items: [
                                          ...sec.items,
                                          { id: `item-${Date.now()}`, title: 'New Item', body: '', badge: '', subtitle: '', url: '' },
                                        ],
                                      }
                                    : sec,
                                ),
                              )
                            }
                            className={secondaryBtnClass}
                          >
                            <Plus size={14} />
                            Add Item
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {section.items.map((item, iIdx) => (
                            <div key={item.id || iIdx} className="space-y-2.5 rounded-xl border border-line bg-white p-4">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10.5px] text-muted uppercase">Item {iIdx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCustomSections((prev) =>
                                      prev.map((sec, i) =>
                                        i === sIdx ? { ...sec, items: sec.items.filter((_, j) => j !== iIdx) } : sec,
                                      ),
                                    )
                                  }
                                  className="text-muted hover:text-red-600"
                                  aria-label="Delete item"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-2.5">
                                <input
                                  type="text"
                                  value={item.title}
                                  onChange={(e) =>
                                    setCustomSections((prev) =>
                                      prev.map((sec, i) =>
                                        i === sIdx
                                          ? {
                                              ...sec,
                                              items: sec.items.map((it, j) => (j === iIdx ? { ...it, title: e.target.value } : it)),
                                            }
                                          : sec,
                                      ),
                                    )
                                  }
                                  placeholder="Title / Question / Name"
                                  className={inputClass}
                                />
                                <input
                                  type="text"
                                  value={item.badge ?? ''}
                                  onChange={(e) =>
                                    setCustomSections((prev) =>
                                      prev.map((sec, i) =>
                                        i === sIdx
                                          ? {
                                              ...sec,
                                              items: sec.items.map((it, j) => (j === iIdx ? { ...it, badge: e.target.value } : it)),
                                            }
                                          : sec,
                                      ),
                                    )
                                  }
                                  placeholder="Badge / Stat (e.g. 40+)"
                                  className={inputClass}
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={item.body}
                                onChange={(e) =>
                                  setCustomSections((prev) =>
                                    prev.map((sec, i) =>
                                      i === sIdx
                                        ? {
                                            ...sec,
                                            items: sec.items.map((it, j) => (j === iIdx ? { ...it, body: e.target.value } : it)),
                                          }
                                        : sec,
                                    ),
                                  )
                                }
                                placeholder="Description / Quote / Answer"
                                className={inputClass}
                              />
                              <div className="grid grid-cols-2 gap-2.5">
                                <input
                                  type="text"
                                  value={item.subtitle ?? ''}
                                  onChange={(e) =>
                                    setCustomSections((prev) =>
                                      prev.map((sec, i) =>
                                        i === sIdx
                                          ? {
                                              ...sec,
                                              items: sec.items.map((it, j) =>
                                                j === iIdx ? { ...it, subtitle: e.target.value } : it,
                                              ),
                                            }
                                          : sec,
                                      ),
                                    )
                                  }
                                  placeholder="Subtitle / Role (optional)"
                                  className={inputClass}
                                />
                                <input
                                  type="url"
                                  value={item.url ?? ''}
                                  onChange={(e) =>
                                    setCustomSections((prev) =>
                                      prev.map((sec, i) =>
                                        i === sIdx
                                          ? {
                                              ...sec,
                                              items: sec.items.map((it, j) => (j === iIdx ? { ...it, url: e.target.value } : it)),
                                            }
                                          : sec,
                                      ),
                                    )
                                  }
                                  placeholder="Link URL (optional)"
                                  className={inputClass}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {/* Tab: Reviews */}
        {activeTab === 'Reviews' && (
          <div className="mt-8 space-y-6">
            <form onSubmit={handleSaveReviews} className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Client Reviews</p>
                  <h2 className="mt-1 text-2xl">Reviews Settings &amp; Curated Testimonials</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setReviews((prev) => ({
                        ...prev,
                        items: [
                          ...prev.items,
                          {
                            id: `review-${Date.now()}`,
                            author: '',
                            role: 'Founder',
                            company: '',
                            projectTitle: projects[0]?.title || '',
                            rating: 5,
                            quote: '',
                            approved: true,
                            source: 'admin',
                          },
                        ],
                      }))
                    }
                    className={secondaryBtnClass}
                  >
                    <Plus size={15} />
                    Add Review
                  </button>
                  <button type="submit" disabled={savingReviews} className={primaryBtnClass}>
                    {savingReviews ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    Save Reviews
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink">
                  <span>Show Reviews Section on Live Site</span>
                  <input
                    type="checkbox"
                    checked={reviews.enabled}
                    onChange={(e) => setReviews((prev) => ({ ...prev, enabled: e.target.checked }))}
                    className="h-4 w-4 accent-brand"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink">
                  <span>Allow Visitors to Submit Reviews ("Leave a Review")</span>
                  <input
                    type="checkbox"
                    checked={reviews.allowPublicSubmission}
                    onChange={(e) => setReviews((prev) => ({ ...prev, allowPublicSubmission: e.target.checked }))}
                    className="h-4 w-4 accent-brand"
                  />
                </label>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>Eyebrow</label>
                  <input
                    type="text"
                    value={reviews.eyebrow}
                    onChange={(e) => setReviews((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Section Title</label>
                  <input
                    type="text"
                    value={reviews.title}
                    onChange={(e) => setReviews((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Subtitle</label>
                  <input
                    type="text"
                    value={reviews.subtitle}
                    onChange={(e) => setReviews((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Review Button Text</label>
                  <input
                    type="text"
                    value={reviews.ctaLabel}
                    onChange={(e) => setReviews((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              {reviews.items.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-line bg-paper p-8 text-center">
                  <p className="font-display text-base text-ink">No admin-added reviews yet</p>
                  <p className="mt-1 text-sm text-muted">Click "Add Review" above to publish client testimonials directly.</p>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {reviews.items.map((review, idx) => (
                    <div key={review.id || idx} className="space-y-3 rounded-2xl border border-line bg-paper p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setReviews((prev) => ({
                                  ...prev,
                                  items: prev.items.map((r, i) => (i === idx ? { ...r, rating: star } : r)),
                                }))
                              }
                              aria-label={`Set ${star} stars`}
                            >
                              <Star
                                size={16}
                                className={star <= review.rating ? 'fill-brand text-brand' : 'text-line'}
                              />
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink">
                            <input
                              type="checkbox"
                              checked={review.approved}
                              onChange={(e) =>
                                setReviews((prev) => ({
                                  ...prev,
                                  items: prev.items.map((r, i) =>
                                    i === idx ? { ...r, approved: e.target.checked } : r,
                                  ),
                                }))
                              }
                              className="h-3.5 w-3.5 accent-brand"
                            />
                            Visible
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setReviews((prev) => ({
                                ...prev,
                                items: prev.items.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Delete review"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Client Name</label>
                          <input
                            type="text"
                            value={review.author}
                            onChange={(e) =>
                              setReviews((prev) => ({
                                ...prev,
                                items: prev.items.map((r, i) => (i === idx ? { ...r, author: e.target.value } : r)),
                              }))
                            }
                            placeholder="Client Name"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Role</label>
                          <input
                            type="text"
                            value={review.role}
                            onChange={(e) =>
                              setReviews((prev) => ({
                                ...prev,
                                items: prev.items.map((r, i) => (i === idx ? { ...r, role: e.target.value } : r)),
                              }))
                            }
                            placeholder="Founder"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Company (Optional)</label>
                          <input
                            type="text"
                            value={review.company ?? ''}
                            onChange={(e) =>
                              setReviews((prev) => ({
                                ...prev,
                                items: prev.items.map((r, i) => (i === idx ? { ...r, company: e.target.value } : r)),
                              }))
                            }
                            placeholder="Company"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Project Tag (Optional)</label>
                          <input
                            type="text"
                            value={review.projectTitle ?? ''}
                            onChange={(e) =>
                              setReviews((prev) => ({
                                ...prev,
                                items: prev.items.map((r, i) =>
                                  i === idx ? { ...r, projectTitle: e.target.value } : r,
                                ),
                              }))
                            }
                            placeholder="TrueMargin Hub"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Review Text</label>
                        <textarea
                          rows={3}
                          value={review.quote}
                          onChange={(e) =>
                            setReviews((prev) => ({
                              ...prev,
                              items: prev.items.map((r, i) => (i === idx ? { ...r, quote: e.target.value } : r)),
                            }))
                          }
                          placeholder="What did the client say?"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="border-b border-line pb-5">
                <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Public Submissions</p>
                <h2 className="mt-1 text-2xl">Visitor-Submitted Reviews ({publicReviewRows.length})</h2>
                <p className="mt-1 text-sm text-body">
                  Reviews submitted via the "Leave a Review" form on your live site appear here for approval.
                </p>
              </div>

              {!publicReviewsTableExists ? (
                <div className="mt-6 space-y-3 rounded-2xl border border-brand/25 bg-brand-tint/60 p-5">
                  <p className="text-sm font-medium text-ink">
                    To let clients submit reviews directly from your public site, run this SQL once in Supabase SQL Editor:
                  </p>
                  <pre className="max-h-56 overflow-auto rounded-xl border border-line bg-white p-4 font-mono text-xs text-ink">
                    {REVIEWS_TABLE_SQL}
                  </pre>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(REVIEWS_TABLE_SQL)
                      showToast('success', 'Reviews table SQL copied!')
                    }}
                    className={secondaryBtnClass}
                  >
                    Copy Reviews SQL
                  </button>
                </div>
              ) : publicReviewRows.length === 0 ? (
                <p className="mt-6 text-sm text-muted">No visitor submissions yet.</p>
              ) : (
                <div className="mt-6 space-y-3">
                  {publicReviewRows.map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-paper p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-ink">{row.author}</span>
                          <span className="font-mono text-xs text-muted">
                            {[row.role, row.company].filter(Boolean).join(' · ')}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                              row.approved ? 'bg-brand-tint text-brand-deep' : 'bg-white text-muted border border-line'
                            }`}
                          >
                            {row.approved ? 'Approved' : 'Pending'}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-body">“{row.quote}”</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePublicReview(row.id, !row.approved)}
                          className={row.approved ? secondaryBtnClass : emeraldBtnClass}
                        >
                          {row.approved ? 'Hide' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePublicReview(row.id)}
                          aria-label={`Delete review from ${row.author}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab: Leads Inbox */}
        {activeTab === 'Leads Inbox' && (
          <div className="mt-8 space-y-6">
            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Inquiries</p>
                  <h2 className="mt-1 text-2xl">
                    Leads Inbox ({leads.length})
                  </h2>
                  <p className="mt-1 text-sm text-body">
                    Quick messages submitted from the Contact section, ordered newest first.
                  </p>
                </div>
                <button type="button" onClick={loadAdminData} disabled={dataLoading} className={secondaryBtnClass}>
                  <RefreshCw size={14} className={dataLoading ? 'animate-spin' : ''} />
                  Refresh Inbox
                </button>
              </div>

              {!leadsTableExists ? (
                <div className="mt-6 space-y-3 rounded-2xl border border-brand/25 bg-brand-tint/60 p-5">
                  <p className="text-sm font-medium text-ink">
                    Run this SQL once in Supabase SQL Editor to enable the Leads Inbox &amp; Click Analytics tables:
                  </p>
                  <pre className="max-h-64 overflow-auto rounded-xl border border-line bg-white p-4 font-mono text-xs text-ink">
                    {LEADS_AND_ANALYTICS_SQL}
                  </pre>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(LEADS_AND_ANALYTICS_SQL)
                      showToast('success', 'Leads & Analytics SQL copied!')
                    }}
                    className={secondaryBtnClass}
                  >
                    Copy Leads &amp; Analytics SQL
                  </button>
                </div>
              ) : leads.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-line bg-paper p-10 text-center">
                  <p className="font-display text-lg text-ink">No messages yet</p>
                  <p className="mt-1 text-sm text-muted">
                    Submissions from the "Send a Quick Message" form will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {leads.map((lead) => (
                    <article
                      key={lead.id}
                      className={`rounded-2xl border p-5 transition-colors ${
                        lead.status === 'New' ? 'border-brand/30 bg-brand-tint/30' : 'border-line bg-paper'
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg leading-tight">{lead.name}</h3>
                            <span className="rounded-full border border-line bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-ink">
                              {lead.projectType}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] ${
                                lead.status === 'New'
                                  ? 'bg-brand text-white'
                                  : lead.status === 'Replied'
                                    ? 'bg-brand-tint text-brand-deep'
                                    : 'border border-line bg-white text-muted'
                              }`}
                            >
                              {lead.status}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-xs text-muted">
                            {lead.email} · {new Date(lead.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={lead.status}
                            onChange={(e) => handleLeadStatusChange(lead.id, e.target.value as LeadStatus)}
                            aria-label={`Status for ${lead.name}`}
                            className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink focus:border-brand focus:outline-none"
                          >
                            <option value="New">New</option>
                            <option value="Replied">Replied</option>
                            <option value="Archived">Archived</option>
                          </select>

                          <a
                            href={`mailto:${lead.email}?subject=${encodeURIComponent(`Re: ${lead.projectType} inquiry`)}`}
                            onClick={() => {
                              if (lead.status === 'New') handleLeadStatusChange(lead.id, 'Replied')
                            }}
                            className={secondaryBtnClass}
                          >
                            <Mail size={14} />
                            Reply via Email
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            aria-label={`Delete message from ${lead.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap rounded-xl border border-line bg-white p-4 text-sm text-body">
                        {lead.message}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab: Bookings */}
        {activeTab === 'Bookings' && (
          <div className="mt-8 space-y-6">
            {(() => {
              const nowMs = Date.now()
              const upcomingBookings = bookings
                .filter((b) => {
                  const ts = new Date(b.startTime).getTime()
                  return !Number.isNaN(ts) && ts >= nowMs
                })
                .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
              const pastBookings = bookings
                .filter((b) => {
                  const ts = new Date(b.startTime).getTime()
                  return Number.isNaN(ts) || ts < nowMs
                })
                .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
              const visibleBookings = bookingFilter === 'upcoming' ? upcomingBookings : pastBookings

              return (
                <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                    <div>
                      <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Cal.com Schedule</p>
                      <h2 className="mt-1 text-2xl">Bookings ({visibleBookings.length})</h2>
                      <p className="mt-1 text-sm text-body">
                        Scheduled calls displayed in Asia/Dhaka timezone.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="inline-flex rounded-full border border-line bg-paper p-1">
                        <button
                          type="button"
                          onClick={() => setBookingFilter('upcoming')}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            bookingFilter === 'upcoming' ? 'bg-ink text-white' : 'text-body hover:text-ink'
                          }`}
                        >
                          Upcoming ({upcomingBookings.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookingFilter('past')}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            bookingFilter === 'past' ? 'bg-ink text-white' : 'text-body hover:text-ink'
                          }`}
                        >
                          Past ({pastBookings.length})
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={loadBookings}
                        disabled={bookingsLoading}
                        className={secondaryBtnClass}
                      >
                        <RefreshCw size={14} className={bookingsLoading ? 'animate-spin' : ''} />
                        Refresh
                      </button>
                    </div>
                  </div>

                  {bookingsLoading && !bookingsLoadedOnce ? (
                    <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-paper p-12 text-center">
                      <Loader2 size={22} className="animate-spin text-brand" />
                      <p className="text-sm text-body">Loading scheduled calls from Cal.com...</p>
                    </div>
                  ) : bookingsError ? (
                    <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/70 p-5 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
                        <div>
                          <p className="text-sm font-medium text-red-900">Unable to load bookings</p>
                          <p className="mt-0.5 text-xs text-red-700">{bookingsError}</p>
                        </div>
                      </div>
                      <button type="button" onClick={loadBookings} disabled={bookingsLoading} className={secondaryBtnClass}>
                        <RefreshCw size={14} className={bookingsLoading ? 'animate-spin' : ''} />
                        Retry
                      </button>
                    </div>
                  ) : visibleBookings.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-line bg-paper p-10 text-center">
                      <Calendar size={22} className="mx-auto text-muted" />
                      <p className="mt-3 font-display text-lg text-ink">
                        {bookingFilter === 'upcoming' ? 'No upcoming bookings' : 'No past bookings'}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {bookingFilter === 'upcoming'
                          ? 'New discovery calls booked through Cal.com will appear here.'
                          : 'Completed or previous Cal.com sessions will show up here.'}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
                      <table className="w-full min-w-[780px] border-collapse text-left">
                        <thead>
                          <tr className="border-b border-line bg-paper font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                            <th className="px-4 py-3 font-medium">Client Name</th>
                            <th className="px-4 py-3 font-medium">Email</th>
                            <th className="px-4 py-3 font-medium">Date &amp; Time (Asia/Dhaka)</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 text-right font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line bg-white text-sm">
                          {visibleBookings.map((booking) => {
                            const statusStyles =
                              booking.status === 'Accepted'
                                ? 'border-brand/20 bg-brand-tint text-brand-deep'
                                : booking.status === 'Pending'
                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                  : 'border-red-200 bg-red-50 text-red-700'
                            const canModifyBooking = bookingFilter === 'upcoming' && booking.status !== 'Cancelled'

                            return (
                              <tr key={booking.id} className="transition-colors hover:bg-paper/60">
                                <td className="px-4 py-3.5 align-middle">
                                  <p className="font-medium text-ink">{booking.clientName}</p>
                                  {booking.title && <p className="mt-0.5 text-xs text-muted">{booking.title}</p>}
                                </td>
                                <td className="px-4 py-3.5 align-middle">
                                  {booking.clientEmail ? (
                                    <a
                                      href={`mailto:${booking.clientEmail}`}
                                      className="font-mono text-xs text-body transition-colors hover:text-brand"
                                    >
                                      {booking.clientEmail}
                                    </a>
                                  ) : (
                                    <span className="font-mono text-xs text-muted">—</span>
                                  )}
                                </td>
                                <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                                  <p className="text-sm text-ink">{formatDhakaDateTime(booking.startTime)}</p>
                                  <p className="font-mono text-[10.5px] text-muted">Asia/Dhaka (BST)</p>
                                </td>
                                <td className="px-4 py-3.5 align-middle">
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${statusStyles}`}
                                  >
                                    {booking.status === 'Accepted' && (
                                      <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                                    )}
                                    {booking.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-right align-middle">
                                  <div className="inline-flex flex-wrap items-center justify-end gap-2">
                                    {booking.joinUrl && booking.status !== 'Cancelled' ? (
                                      <a
                                        href={booking.joinUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-brand"
                                      >
                                        <Video size={13} />
                                        Join Meet
                                        <ArrowUpRight size={13} />
                                      </a>
                                    ) : !canModifyBooking ? (
                                      <span className="font-mono text-xs text-muted">
                                        {booking.status === 'Cancelled' ? 'Cancelled' : 'No link'}
                                      </span>
                                    ) : null}

                                    {canModifyBooking && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => openRescheduleBookingModal(booking)}
                                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-ink/25 hover:bg-paper"
                                        >
                                          <Pencil size={12} />
                                          Edit
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openCancelBookingModal(booking)}
                                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-body transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                        >
                                          <X size={12} />
                                          Cancel
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )
            })()}

            {/* Cancel Booking Confirmation Modal */}
            <AnimatePresence>
              {cancelBookingTarget && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    if (!cancellingBooking) setCancelBookingTarget(null)
                  }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Cancel booking"
                >
                  <motion.form
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.22 }}
                    onClick={(e) => e.stopPropagation()}
                    onSubmit={handleConfirmCancelBooking}
                    className="w-full max-w-[460px] rounded-3xl border border-line bg-white p-6 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                      <div>
                        <p className="font-mono text-[11px] tracking-[0.08em] text-red-600 uppercase">
                          Cancel Scheduled Call
                        </p>
                        <h3 className="mt-1 text-xl text-ink">{cancelBookingTarget.clientName}</h3>
                        <p className="mt-1 font-mono text-xs text-muted">
                          {formatDhakaDateTime(cancelBookingTarget.startTime)} · Asia/Dhaka
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={cancellingBooking}
                        onClick={() => setCancelBookingTarget(null)}
                        aria-label="Close cancel modal"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:bg-paper disabled:opacity-50"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="mt-5 space-y-4">
                      <p className="text-sm text-body">
                        This will cancel the Cal.com meeting and notify the attendee via email.
                      </p>
                      <div>
                        <label className={labelClass}>Cancellation Reason (Optional)</label>
                        <input
                          type="text"
                          value={cancelReasonInput}
                          onChange={(e) => setCancelReasonInput(e.target.value)}
                          placeholder="Cancelled by host"
                          disabled={cancellingBooking}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
                      <button
                        type="button"
                        disabled={cancellingBooking}
                        onClick={() => setCancelBookingTarget(null)}
                        className={secondaryBtnClass}
                      >
                        Keep Booking
                      </button>
                      <button
                        type="submit"
                        disabled={cancellingBooking}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {cancellingBooking ? <Loader2 size={15} className="animate-spin" /> : <X size={15} />}
                        {cancellingBooking ? 'Cancelling...' : 'Confirm Cancel'}
                      </button>
                    </div>
                  </motion.form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reschedule Booking Modal */}
            <AnimatePresence>
              {rescheduleBookingTarget && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    if (!reschedulingBooking) setRescheduleBookingTarget(null)
                  }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Reschedule booking"
                >
                  <motion.form
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.22 }}
                    onClick={(e) => e.stopPropagation()}
                    onSubmit={handleConfirmRescheduleBooking}
                    className="w-full max-w-[480px] rounded-3xl border border-line bg-white p-6 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                      <div>
                        <p className="font-mono text-[11px] tracking-[0.08em] text-brand uppercase">
                          Reschedule Call
                        </p>
                        <h3 className="mt-1 text-xl text-ink">{rescheduleBookingTarget.clientName}</h3>
                        <p className="mt-1 font-mono text-xs text-muted">
                          Current: {formatDhakaDateTime(rescheduleBookingTarget.startTime)} (Asia/Dhaka)
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={reschedulingBooking}
                        onClick={() => setRescheduleBookingTarget(null)}
                        aria-label="Close reschedule modal"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:bg-paper disabled:opacity-50"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div>
                        <label className={labelClass}>New Date &amp; Time (Asia/Dhaka, UTC+06)</label>
                        <input
                          type="datetime-local"
                          required
                          value={rescheduleDateTimeInput}
                          onChange={(e) => {
                            setRescheduleDateTimeInput(e.target.value)
                            setRescheduleModalError('')
                          }}
                          disabled={reschedulingBooking}
                          className={inputClass}
                        />
                        {(() => {
                          const previewUtc = dhakaDateTimeLocalToUtcIso(rescheduleDateTimeInput)
                          return previewUtc ? (
                            <p className="mt-1.5 font-mono text-[11px] text-muted">
                              {formatDhakaDateTime(previewUtc)} Asia/Dhaka · {previewUtc}
                            </p>
                          ) : null
                        })()}
                      </div>

                      <div>
                        <label className={labelClass}>Rescheduling Reason (Optional)</label>
                        <input
                          type="text"
                          value={rescheduleReasonInput}
                          onChange={(e) => setRescheduleReasonInput(e.target.value)}
                          placeholder="Rescheduled by host"
                          disabled={reschedulingBooking}
                          className={inputClass}
                        />
                      </div>

                      {rescheduleModalError && (
                        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                          <AlertCircle size={15} className="mt-0.5 shrink-0" />
                          <span>{rescheduleModalError}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
                      <button
                        type="button"
                        disabled={reschedulingBooking}
                        onClick={() => setRescheduleBookingTarget(null)}
                        className={secondaryBtnClass}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={reschedulingBooking}
                        className={primaryBtnClass}
                      >
                        {reschedulingBooking ? <Loader2 size={15} className="animate-spin" /> : <Calendar size={15} />}
                        {reschedulingBooking ? 'Rescheduling...' : 'Save New Time'}
                      </button>
                    </div>
                  </motion.form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Tab: SEO & Settings */}
        {activeTab === 'SEO & Settings' && (
          <form onSubmit={handleSaveSeoSettings} className="mt-8 space-y-6">
            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">SEO &amp; General</p>
                  <h2 className="mt-1 text-2xl">Search Metadata, Availability &amp; Assets</h2>
                </div>
                <button
                  type="submit"
                  disabled={savingSeo || uploadingFavicon || uploadingOgImage || deletingSeoField !== null}
                  className={primaryBtnClass}
                >
                  {savingSeo ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save SEO &amp; Settings
                </button>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label className={labelClass}>Site Title (`document.title` &amp; `og:title`)</label>
                  <input
                    type="text"
                    value={seoSettings.siteTitle}
                    onChange={(e) => setSeoSettings((prev) => ({ ...prev, siteTitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Meta Description</label>
                  <textarea
                    rows={3}
                    value={seoSettings.metaDescription}
                    onChange={(e) => setSeoSettings((prev) => ({ ...prev, metaDescription: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-paper p-5 md:grid-cols-2">
                  <label className="flex items-center justify-between gap-4 rounded-xl border border-line bg-white px-4 py-3 text-sm font-medium text-ink">
                    <div>
                      <span className="block">Available for new projects</span>
                      <span className="font-mono text-[11px] font-normal text-muted">
                        Controls the emerald live indicator in the Hero pill
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={seoSettings.availableForWork}
                      onChange={(e) => setSeoSettings((prev) => ({ ...prev, availableForWork: e.target.checked }))}
                      className="h-4 w-4 accent-brand"
                    />
                  </label>

                  <div>
                    <label className={labelClass}>Custom Hero Status Text (Optional)</label>
                    <input
                      type="text"
                      value={seoSettings.availabilityText}
                      onChange={(e) => setSeoSettings((prev) => ({ ...prev, availabilityText: e.target.value }))}
                      placeholder="Leave empty to use Hero Eyebrow"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-paper p-5">
                    <label className={labelClass}>Favicon (`portfolio-assets`)</label>
                    <div className="mt-2 flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
                        {seoSettings.faviconUrl ? (
                          <img src={seoSettings.faviconUrl} alt="Favicon preview" className="h-10 w-10 object-contain" />
                        ) : (
                          <ImagePlus size={18} className="text-muted" />
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <label className={`${secondaryBtnClass} cursor-pointer`}>
                            {uploadingFavicon ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                            {uploadingFavicon ? 'Uploading...' : 'Upload Favicon'}
                            <input
                              type="file"
                              accept="image/png,image/x-icon,image/svg+xml,image/webp"
                              disabled={uploadingFavicon || deletingSeoField === 'faviconUrl'}
                              onChange={(e) => handleSeoAssetUpload(e, 'faviconUrl')}
                              className="sr-only"
                            />
                          </label>
                          {seoSettings.faviconUrl && (
                            <button
                              type="button"
                              disabled={uploadingFavicon || deletingSeoField === 'faviconUrl'}
                              onClick={() => handleSeoAssetDelete('faviconUrl')}
                              className={`${secondaryBtnClass} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}
                            >
                              {deletingSeoField === 'faviconUrl' ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Trash2 size={14} />
                              )}
                              Delete
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={seoSettings.faviconUrl}
                          onChange={(e) => setSeoSettings((prev) => ({ ...prev, faviconUrl: e.target.value }))}
                          placeholder="/favicon.png or https://..."
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-paper p-5">
                    <label className={labelClass}>Open Graph Share Image (`portfolio-assets`)</label>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="aspect-[1200/630] w-32 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
                        {seoSettings.ogImageUrl ? (
                          <img src={seoSettings.ogImageUrl} alt="OG preview" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted">
                            <ImagePlus size={18} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <label className={`${secondaryBtnClass} cursor-pointer`}>
                            {uploadingOgImage ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                            {uploadingOgImage ? 'Uploading...' : 'Upload OG Image'}
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingOgImage || deletingSeoField === 'ogImageUrl'}
                              onChange={(e) => handleSeoAssetUpload(e, 'ogImageUrl')}
                              className="sr-only"
                            />
                          </label>
                          {seoSettings.ogImageUrl && (
                            <button
                              type="button"
                              disabled={uploadingOgImage || deletingSeoField === 'ogImageUrl'}
                              onClick={() => handleSeoAssetDelete('ogImageUrl')}
                              className={`${secondaryBtnClass} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}
                            >
                              {deletingSeoField === 'ogImageUrl' ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Trash2 size={14} />
                              )}
                              Delete
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={seoSettings.ogImageUrl}
                          onChange={(e) => setSeoSettings((prev) => ({ ...prev, ogImageUrl: e.target.value }))}
                          placeholder="https://..."
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </form>
        )}

        {/* Tab 4: Footer & Contact Links */}
        {activeTab === 'Footer & Contact' && (
          <form onSubmit={handleSaveFooter} className="mt-8 space-y-6">
            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Footer &amp; Contact</p>
                  <h2 className="mt-1 text-2xl">CTA &amp; Direct Channels</h2>
                </div>
                <button type="submit" disabled={savingFooter} className={primaryBtnClass}>
                  {savingFooter ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save Footer &amp; Contact
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Eyebrow</label>
                  <input
                    type="text"
                    value={footer.eyebrow}
                    onChange={(e) => setFooter((prev) => ({ ...prev, eyebrow: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Navbar CTA Label</label>
                  <input
                    type="text"
                    value={footer.navCtaText}
                    onChange={(e) => setFooter((prev) => ({ ...prev, navCtaText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>CTA Headline</label>
                  <input
                    type="text"
                    value={footer.title}
                    onChange={(e) => setFooter((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>CTA Subtext</label>
                  <textarea
                    rows={2}
                    value={footer.subtitle}
                    onChange={(e) => setFooter((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Booking CTA Label</label>
                  <input
                    type="text"
                    value={footer.bookingCtaText}
                    onChange={(e) => setFooter((prev) => ({ ...prev, bookingCtaText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Booking URL</label>
                  <input
                    type="url"
                    value={footer.bookingUrl}
                    onChange={(e) => setFooter((prev) => ({ ...prev, bookingUrl: e.target.value }))}
                    placeholder="https://cal.com/..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>WhatsApp Button Label</label>
                  <input
                    type="text"
                    value={footer.whatsappCtaText}
                    onChange={(e) => setFooter((prev) => ({ ...prev, whatsappCtaText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>WhatsApp URL</label>
                  <input
                    type="url"
                    value={footer.whatsappUrl}
                    onChange={(e) => setFooter((prev) => ({ ...prev, whatsappUrl: e.target.value }))}
                    placeholder="https://wa.me/..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Direct Email</label>
                  <input
                    type="email"
                    value={footer.email}
                    onChange={(e) => setFooter((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="hello@your-domain.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Copy Email Button Label</label>
                  <input
                    type="text"
                    value={footer.copyEmailText}
                    onChange={(e) => setFooter((prev) => ({ ...prev, copyEmailText: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Copyright Text</label>
                  <input
                    type="text"
                    value={footer.copyright}
                    onChange={(e) => setFooter((prev) => ({ ...prev, copyright: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Social Profiles</p>
                  <h2 className="mt-1 text-2xl">Dynamic Social Links</h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFooter((prev) => ({
                      ...prev,
                      socialLinks: [
                        ...prev.socialLinks,
                        { id: `social-${Date.now()}`, label: 'X', platform: 'x', url: 'https://x.com/' },
                      ],
                    }))
                  }
                  className={secondaryBtnClass}
                >
                  <Plus size={15} />
                  Add Social Link
                </button>
              </div>

              <div className="mt-6 space-y-3">
                {footer.socialLinks.map((link, idx) => (
                  <div
                    key={link.id || idx}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-paper p-4 sm:grid-cols-[160px_180px_1fr_auto] sm:items-end"
                  >
                    <div>
                      <label className={labelClass}>Platform Icon</label>
                      <select
                        value={link.platform}
                        onChange={(e) => {
                          const platform = e.target.value
                          const labelMatch = SOCIAL_PLATFORMS.find((p) => p.value === platform)?.label
                          setFooter((prev) => ({
                            ...prev,
                            socialLinks: prev.socialLinks.map((item, i) =>
                              i === idx
                                ? { ...item, platform, label: item.label || labelMatch || platform }
                                : item,
                            ),
                          }))
                        }}
                        className={inputClass}
                      >
                        {SOCIAL_PLATFORMS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Accessible Label</label>
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) =>
                          setFooter((prev) => ({
                            ...prev,
                            socialLinks: prev.socialLinks.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item,
                            ),
                          }))
                        }
                        placeholder="GitHub"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>URL</label>
                      <input
                        type="text"
                        value={link.url}
                        onChange={(e) =>
                          setFooter((prev) => ({
                            ...prev,
                            socialLinks: prev.socialLinks.map((item, i) =>
                              i === idx ? { ...item, url: e.target.value } : item,
                            ),
                          }))
                        }
                        placeholder="https://... or mailto:..."
                        className={inputClass}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setFooter((prev) => ({
                          ...prev,
                          socialLinks: prev.socialLinks.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label={`Remove ${link.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end border-t border-line pt-5">
                <button type="submit" disabled={savingFooter} className={primaryBtnClass}>
                  {savingFooter ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save Footer &amp; Contact
                </button>
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs tracking-[0.1em] text-brand uppercase">Portability</p>
                  <h2 className="mt-1 text-2xl">Backup &amp; Restore (JSON)</h2>
                  <p className="mt-1 text-sm text-body">
                    Download a full snapshot of your portfolio content anytime or restore sections from a backup file.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button type="button" onClick={handleExportBackup} className={secondaryBtnClass}>
                    <Download size={15} />
                    Export JSON Backup
                  </button>
                  <label className={`${secondaryBtnClass} cursor-pointer`}>
                    {importingBackup ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                    {importingBackup ? 'Restoring...' : 'Import JSON Backup'}
                    <input
                      type="file"
                      accept="application/json,.json"
                      disabled={importingBackup}
                      onChange={handleImportBackup}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </section>
          </form>
        )}
      </main>

      {/* Toast Confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className={`fixed right-5 bottom-5 z-50 flex max-w-[380px] items-center gap-2.5 rounded-full px-4 py-3 text-sm font-medium shadow-lg ${
              toast.type === 'success' ? 'bg-ink text-white' : 'bg-red-700 text-white'
            }`}
            role="status"
            aria-live="polite"
          >
            {toast.type === 'success' ? (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                <Check size={12} strokeWidth={2.5} />
              </span>
            ) : (
              <AlertCircle size={17} className="shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
