import { PROJECTS } from '../data/projects'
import { supabase } from './supabase'

export type SiteMetaContent = {
  brandName: string
  monogram: string
  siteTitle: string
}

export type HeroContent = {
  eyebrow: string
  headline: string
  subtitle: string
  subtitleHighlight: string
  primaryCtaText: string
  secondaryCtaText: string
  secondaryCtaUrl: string
  locationText: string
  bookingUrl: string
}

export type ProjectUiOverride = {
  videoLabel?: string
  liveLabel?: string
  badgeTone?: 'brand' | 'neutral'
  solutionHighlight?: string
  status?: string
  filterTag?: string
  categoryLabel?: string
  tagline?: string
  whatIBuilt?: string
  features?: string[]
  architecture?: string[]
  keyImpact?: string[]
  demoUrl?: string
}

export type WorkMetaContent = {
  eyebrow: string
  title: string
  allFilterLabel: string
  filterTabs: string[]
  defaultVideoLabel: string
  defaultLiveLabel: string
  hideEmptyProjectsFallback?: boolean
  projectOverrides: Record<string, ProjectUiOverride>
}

export type ReviewItem = {
  id: string
  author: string
  role: string
  company?: string
  projectTitle?: string
  rating: number
  quote: string
  approved: boolean
  createdAt?: string
  source?: 'admin' | 'public'
}

export type ReviewsContent = {
  enabled: boolean
  eyebrow: string
  title: string
  subtitle: string
  ctaLabel: string
  allowPublicSubmission: boolean
  items: ReviewItem[]
}

export type ProcessStep = {
  n: string
  icon: string
  title: string
  body: string
}

export type ProcessContent = {
  eyebrow: string
  title: string
  subtitle: string
  steps: ProcessStep[]
}

export type ServiceItem = {
  icon: string
  title: string
  body: string
  tag: string
  ctaUrl?: string
}

export type ServicesContent = {
  eyebrow: string
  title: string
  subtitle: string
  items: ServiceItem[]
}

export type StackItem = {
  name: string
  icon: string
}

export type StackGroup = {
  category: string
  indexLabel?: string
  subtitle?: string
  icon?: string
  items: StackItem[]
  specs?: string[]
}

export type StackContent = {
  eyebrow: string
  title: string
  groups: StackGroup[]
}

export type AboutContent = {
  eyebrow: string
  title: string
  paragraphs: string[]
  bioHighlight: string
  headshotUrl: string
  headshotAlt: string
  caption: string
}

export type SocialLinkItem = {
  id: string
  label: string
  platform: string
  url: string
}

export type FooterContent = {
  eyebrow: string
  title: string
  subtitle: string
  navCtaText: string
  bookingCtaText: string
  whatsappCtaText: string
  copyEmailText: string
  bookingUrl: string
  whatsappUrl: string
  email: string
  githubUrl: string
  linkedinUrl: string
  socialLinks: SocialLinkItem[]
  headshotUrl: string
  copyright: string
}

export type CustomSectionLayout = 'cards' | 'stats' | 'faq'

export type CustomSectionItem = {
  id: string
  title: string
  subtitle?: string
  body: string
  badge?: string
  url?: string
}

export type CustomSection = {
  id: string
  eyebrow: string
  title: string
  subtitle: string
  layout: CustomSectionLayout
  surface: 'paper' | 'white'
  items: CustomSectionItem[]
}

export type SeoSettingsContent = {
  siteTitle: string
  metaDescription: string
  availableForWork: boolean
  availabilityText: string
  faviconUrl: string
  ogImageUrl: string
}

export type LeadStatus = 'New' | 'Replied' | 'Archived'

export type LeadItem = {
  id: string
  name: string
  email: string
  projectType: string
  message: string
  status: LeadStatus
  createdAt: string
}

export type AnalyticsEventType = 'page_view' | 'cta_click' | 'project_click'

export type AnalyticsBreakdownItem = {
  label: string
  eventType: AnalyticsEventType
  count: number
}

export type AnalyticsSummary = {
  tableExists: boolean
  totalViews: number
  ctaClicks: number
  projectClicks: number
  topItems: AnalyticsBreakdownItem[]
}

export type ProjectCategory = 'SaaS' | 'Web' | 'AI & Automation'

export type ProjectItem = {
  id: string
  title: string
  badge: string
  status: string
  badgeTone: 'brand' | 'neutral'
  role: string
  category: string
  filterTag: string
  tags: string[]
  tagline: string
  problem: string
  solution: string
  whatIBuilt: string
  features: string[]
  architecture: string[]
  keyImpact: string[]
  solutionHighlight?: string
  impact: string
  videoLabel: string
  liveLabel: string
  loomUrl: string
  demoUrl?: string
  previewType?: string
  imageUrl?: string
  chips: string[]
  liveUrl?: string
  sortOrder: number
}

export type PortfolioData = {
  siteMeta: SiteMetaContent
  seoSettings: SeoSettingsContent
  hero: HeroContent
  workMeta: WorkMetaContent
  process: ProcessContent
  services: ServicesContent
  stack: StackContent
  about: AboutContent
  reviews: ReviewsContent
  footer: FooterContent
  customSections: CustomSection[]
  projects: ProjectItem[]
}

export const DEFAULT_SITE_META: SiteMetaContent = {
  brandName: 'Sabbir.',
  monogram: 'S',
  siteTitle: 'Md Sabbir Hossan — Full-Stack Web & AI Automation Builder',
}

export const DEFAULT_SEO_SETTINGS: SeoSettingsContent = {
  siteTitle: 'Md Sabbir Hossan — Full-Stack Web & AI Automation Builder',
  metaDescription:
    'Explore Md Sabbir Hossan’s portfolio of custom web apps, business websites, and AI automation for founders and businesses seeking efficient, margin-saving systems.',
  availableForWork: true,
  availabilityText: '',
  faviconUrl: '/favicon.png',
  ogImageUrl: 'https://sabbirhossan.pages.dev/og-image.png',
}

export const DEFAULT_BOOKING_URL = 'https://cal.com/sabbir-hossan-bllqn7/discovery'

function isPlaceholderBookingUrl(url?: string): boolean {
  if (!url) return true
  const trimmed = url.trim()
  return trimmed.length === 0 || /cal\.com\/your-username\b/i.test(trimmed)
}

export const DEFAULT_HERO: HeroContent = {
  eyebrow: 'FULL-STACK WEB & AI AUTOMATION BUILDER',
  headline: 'I build custom web apps and AI automation systems that save time and protect margins.',
  subtitle:
    'Combining modern AI workflows with full-stack engineering and a business-first mindset to ship production-ready systems faster.',
  subtitleHighlight: 'business-first mindset',
  primaryCtaText: 'Book a 15-Min Call',
  secondaryCtaText: 'See Live Work',
  secondaryCtaUrl: '#work',
  locationText: 'Based in Dhaka · Working with founders & businesses worldwide',
  bookingUrl: DEFAULT_BOOKING_URL,
}

export const DEFAULT_WORK_META: WorkMetaContent = {
  eyebrow: 'Case studies',
  title: 'Selected Work',
  allFilterLabel: 'All',
  filterTabs: ['SaaS', 'Web', 'AI & Automation'],
  defaultVideoLabel: 'View Case Study',
  defaultLiveLabel: 'Live Site',
  hideEmptyProjectsFallback: false,
  projectOverrides: {},
}

export const DEFAULT_REVIEWS: ReviewsContent = {
  enabled: true,
  eyebrow: 'Client Feedback',
  title: 'Reviews & Testimonials',
  subtitle: 'Feedback from founders and teams I have built with.',
  ctaLabel: 'Leave a Review',
  allowPublicSubmission: true,
  items: [],
}

export const DEFAULT_PROCESS: ProcessContent = {
  eyebrow: 'Process',
  title: 'How I Work',
  subtitle: 'A clear process from business bottleneck to live system.',
  steps: [
    {
      n: '01',
      icon: 'BrainCircuit',
      title: 'Audit the Bottleneck',
      body: 'Identify where your team loses time, leads, or margin before writing a single line of code.',
    },
    {
      n: '02',
      icon: 'Layers',
      title: 'Architect Clearly',
      body: 'Turn messy manual workflows into simple, reliable web apps and clean automations.',
    },
    {
      n: '03',
      icon: 'TrendingUp',
      title: 'Ship & Refine',
      body: 'Deliver fast, validate in real operations, and polish until the system runs smoothly.',
    },
  ],
}

export const DEFAULT_SERVICES: ServicesContent = {
  eyebrow: 'Services',
  title: 'Ways to Work Together',
  subtitle: 'Focused systems built directly with you—no middlemen.',
  items: [
    {
      icon: 'LayoutDashboard',
      title: 'Custom Web Apps & MVPs',
      body: 'Production-ready web apps, internal dashboards, and scalable SaaS MVPs built with Next.js and Supabase.',
      tag: 'Project-Based',
    },
    {
      icon: 'Globe',
      title: 'High-Converting Business Websites',
      body: 'Fast, minimalist agency and business websites with clean mobile UX and complete tool integrations.',
      tag: 'Fixed Sprint',
    },
    {
      icon: 'Workflow',
      title: 'AI & Workflow Automation',
      body: 'Automated lead capture, Meta/WhatsApp chatbots, and n8n workflows that cut repetitive manual work.',
      tag: 'Custom Scope',
    },
  ],
}

export const DEFAULT_STACK: StackContent = {
  eyebrow: 'Tools & Stack',
  title: 'What I build with',
  groups: [
    {
      category: 'Web & Full-Stack',
      indexLabel: '01 / FRONTEND',
      subtitle: 'Fast interfaces and production-ready SaaS apps.',
      icon: 'Layers',
      items: [
        { name: 'Next.js', icon: 'Braces' },
        { name: 'React', icon: 'Atom' },
        { name: 'TypeScript', icon: 'FileCode2' },
        { name: 'Tailwind CSS', icon: 'Wind' },
        { name: 'PWA', icon: 'Smartphone' },
        { name: 'Figma', icon: 'PenTool' },
      ],
      specs: ['Responsive PWA', 'SEO Ready', 'Fast Load'],
    },
    {
      category: 'Backend & Cloud',
      indexLabel: '02 / INFRASTRUCTURE',
      subtitle: 'Secure auth, scalable databases, and global edge infrastructure.',
      icon: 'Database',
      items: [
        { name: 'Supabase', icon: 'Database' },
        { name: 'PostgreSQL', icon: 'Database' },
        { name: 'Auth & RLS Security', icon: 'Shield' },
        { name: 'Next.js API Routes', icon: 'Braces' },
        { name: 'Vercel Edge', icon: 'Triangle' },
        { name: 'Cloudflare & DNS', icon: 'Globe' },
        { name: 'Cloudinary', icon: 'Server' },
        { name: 'Webhooks & Cron', icon: 'Webhook' },
        { name: 'REST APIs', icon: 'Plug' },
      ],
      specs: ['Serverless', 'Row-Level Security', 'Zero-Downtime'],
    },
    {
      category: 'AI, RAG & Automation',
      indexLabel: '03 / INTELLIGENCE',
      subtitle: 'Custom knowledge bots, agents, and automated workflows.',
      icon: 'Bot',
      items: [
        { name: 'RAG Pipelines', icon: 'BrainCircuit' },
        { name: 'Supabase pgvector', icon: 'Database' },
        { name: 'OpenAI / Gemini / Claude', icon: 'Sparkles' },
        { name: 'AI Agents & Vision', icon: 'Bot' },
        { name: 'n8n', icon: 'Workflow' },
        { name: 'Webhooks & Cron', icon: 'Webhook' },
        { name: 'Meta Graph API', icon: 'Network' },
        { name: 'CRM & Sheets Sync', icon: 'Table' },
      ],
      specs: ['Custom Agents', '24/7 Workflows', 'API Synced'],
    },
  ],
}

export const DEFAULT_ABOUT: AboutContent = {
  eyebrow: 'ABOUT ME',
  title: 'Business logic first. Clean code second.',
  paragraphs: [
    'I’m Md Sabbir Hossan, a Dhaka-based full-stack web and AI automation builder working directly with founders and businesses worldwide.',
    'I come from a business and accounting background, not just a coding one. Before writing a line of code, I look at where your team is losing time, leads, or margin—and build the simplest system to fix it.',
    'Recently, I built and shipped TrueMargin Hub (a live profit-tracking SaaS for e-commerce stores) and delivered a fully integrated website for a client agency. When we work together, you deal directly with the person building the product and wiring the automations—fast turnaround, clean execution, no middlemen.',
  ],
  bioHighlight: 'TrueMargin Hub',
  headshotUrl: '',
  headshotAlt: 'Portrait of Md Sabbir Hossan',
  caption: 'Md Sabbir Hossan · Dhaka, BD',
}

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  { id: 'github', label: 'GitHub', platform: 'github', url: 'https://github.com/your-username' },
  { id: 'linkedin', label: 'LinkedIn', platform: 'linkedin', url: 'https://www.linkedin.com/in/your-username' },
  { id: 'email', label: 'Email', platform: 'email', url: 'mailto:hello@your-domain.com' },
  { id: 'whatsapp', label: 'WhatsApp', platform: 'whatsapp', url: 'https://wa.me/your-number' },
]

export const DEFAULT_FOOTER: FooterContent = {
  eyebrow: "LET'S TALK",
  title: 'Have a website, web app, or automation project in mind?',
  subtitle: 'Skip the long forms. Pick a 15-minute slot or send a quick message directly.',
  navCtaText: 'Book a Call',
  bookingCtaText: 'Book a 15-Min Call',
  whatsappCtaText: 'Message on WhatsApp',
  copyEmailText: 'Copy Email',
  bookingUrl: DEFAULT_BOOKING_URL,
  whatsappUrl: 'https://wa.me/your-number',
  email: 'hello@your-domain.com',
  githubUrl: 'https://github.com/your-username',
  linkedinUrl: 'https://www.linkedin.com/in/your-username',
  socialLinks: DEFAULT_SOCIAL_LINKS,
  headshotUrl: '',
  copyright: '© 2026 Md Sabbir Hossan. All rights reserved.',
}

export const DEFAULT_PROJECTS: ProjectItem[] = PROJECTS.map((project, index) => ({
  id: project.id,
  title: project.title,
  badge: project.status,
  status: project.status,
  badgeTone: /live|beta|mvp|workflow/i.test(project.status) ? 'brand' : 'neutral',
  role: project.category,
  category: project.category,
  filterTag: project.filterTag,
  tags: [project.filterTag],
  tagline: project.tagline,
  problem: project.problem,
  solution: project.whatIBuilt,
  whatIBuilt: project.whatIBuilt,
  features: project.features,
  architecture: project.architecture ?? [],
  keyImpact: project.keyImpact ?? [],
  impact: project.tagline,
  videoLabel: 'View Case Study',
  liveLabel: 'Live Site',
  loomUrl: '',
  demoUrl: project.demoUrl,
  previewType: project.id,
  imageUrl: project.image,
  chips: project.techStack,
  liveUrl: project.liveUrl || undefined,
  sortOrder: index + 1,
}))

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  siteMeta: DEFAULT_SITE_META,
  seoSettings: DEFAULT_SEO_SETTINGS,
  hero: DEFAULT_HERO,
  workMeta: DEFAULT_WORK_META,
  process: DEFAULT_PROCESS,
  services: DEFAULT_SERVICES,
  stack: DEFAULT_STACK,
  about: DEFAULT_ABOUT,
  reviews: DEFAULT_REVIEWS,
  footer: DEFAULT_FOOTER,
  customSections: [],
  projects: DEFAULT_PROJECTS,
}

type UnknownRecord = Record<string, unknown>

function asRecord(value: unknown): UnknownRecord | null {
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as UnknownRecord) : null
    } catch {
      return null
    }
  }
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : null
}

function pickString(record: UnknownRecord, keys: string[], fallback: string): string {
  for (const key of keys) {
    const val = record[key]
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim()
    }
  }
  return fallback
}

function pickOptionalString(record: UnknownRecord, keys: string[], fallback = ''): string {
  for (const key of keys) {
    const val = record[key]
    if (typeof val === 'string') {
      return val.trim()
    }
  }
  return fallback
}

function pickStringArray(value: unknown, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const items = value
      .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
      .filter((entry) => entry.length > 0)
    return items.length > 0 ? items : fallback
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const split = value
      .split(/\r?\n\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean)
    return split.length > 0 ? split : fallback
  }
  return fallback
}

function normalizeSiteMeta(raw: unknown): SiteMetaContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_SITE_META
  return {
    brandName: pickString(data, ['brandName', 'brand_name'], DEFAULT_SITE_META.brandName),
    monogram: pickString(data, ['monogram', 'logoLetter', 'logo_letter'], DEFAULT_SITE_META.monogram),
    siteTitle: pickString(data, ['siteTitle', 'site_title', 'pageTitle', 'page_title'], DEFAULT_SITE_META.siteTitle),
  }
}

function normalizeSeoSettings(raw: unknown): SeoSettingsContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_SEO_SETTINGS
  return {
    siteTitle: pickString(data, ['siteTitle', 'site_title'], DEFAULT_SEO_SETTINGS.siteTitle),
    metaDescription: pickString(data, ['metaDescription', 'meta_description', 'description'], DEFAULT_SEO_SETTINGS.metaDescription),
    availableForWork:
      typeof data.availableForWork === 'boolean'
        ? data.availableForWork
        : typeof data.available_for_work === 'boolean'
          ? data.available_for_work
          : DEFAULT_SEO_SETTINGS.availableForWork,
    availabilityText: pickOptionalString(data, ['availabilityText', 'availability_text', 'statusText', 'status_text'], ''),
    faviconUrl: pickOptionalString(data, ['faviconUrl', 'favicon_url'], DEFAULT_SEO_SETTINGS.faviconUrl),
    ogImageUrl: pickOptionalString(data, ['ogImageUrl', 'og_image_url', 'ogImage'], DEFAULT_SEO_SETTINGS.ogImageUrl),
  }
}

function normalizeHero(raw: unknown): HeroContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_HERO

  return {
    eyebrow: pickString(data, ['eyebrow', 'badge', 'kicker', 'tag'], DEFAULT_HERO.eyebrow),
    headline: pickString(data, ['headline', 'title', 'heading'], DEFAULT_HERO.headline),
    subtitle: pickString(data, ['subtitle', 'subheadline', 'description', 'body'], DEFAULT_HERO.subtitle),
    subtitleHighlight: pickOptionalString(
      data,
      ['subtitleHighlight', 'subtitle_highlight', 'highlight'],
      DEFAULT_HERO.subtitleHighlight,
    ),
    primaryCtaText: pickString(
      data,
      ['primaryCtaText', 'primary_cta_text', 'ctaText', 'cta_text', 'bookingCtaText', 'booking_cta_text'],
      DEFAULT_HERO.primaryCtaText,
    ),
    secondaryCtaText: pickString(
      data,
      ['secondaryCtaText', 'secondary_cta_text', 'secondaryLabel', 'secondary_label'],
      DEFAULT_HERO.secondaryCtaText,
    ),
    secondaryCtaUrl: pickString(
      data,
      ['secondaryCtaUrl', 'secondary_cta_url', 'secondaryUrl', 'secondary_url'],
      DEFAULT_HERO.secondaryCtaUrl,
    ),
    locationText: pickString(
      data,
      ['locationText', 'location_text', 'location', 'tagline', 'meta'],
      DEFAULT_HERO.locationText,
    ),
    bookingUrl: (() => {
      const rawUrl = pickOptionalString(
        data,
        ['bookingUrl', 'booking_url', 'primaryCtaUrl', 'primary_cta_url', 'ctaUrl', 'cta_url'],
        '',
      )
      return isPlaceholderBookingUrl(rawUrl) ? '' : rawUrl
    })(),
  }
}

function normalizeWorkMeta(raw: unknown): WorkMetaContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_WORK_META

  const rawOverrides = asRecord(data.projectOverrides)
  const projectOverrides: Record<string, ProjectUiOverride> = {}
  if (rawOverrides) {
    for (const [key, val] of Object.entries(rawOverrides)) {
      const rec = asRecord(val)
      if (!rec) continue
      const badgeToneRaw = pickOptionalString(rec, ['badgeTone'], '').toLowerCase()
      const featuresList = Array.isArray(rec.features)
        ? rec.features.map((f) => (typeof f === 'string' ? f.trim() : '')).filter(Boolean)
        : undefined
      const architectureList = Array.isArray(rec.architecture)
        ? rec.architecture.map((f) => (typeof f === 'string' ? f.trim() : '')).filter(Boolean)
        : undefined
      const keyImpactList = Array.isArray(rec.keyImpact)
        ? rec.keyImpact.map((f) => (typeof f === 'string' ? f.trim() : '')).filter(Boolean)
        : undefined
      projectOverrides[key] = {
        videoLabel: pickOptionalString(rec, ['videoLabel'], '') || undefined,
        liveLabel: pickOptionalString(rec, ['liveLabel'], '') || undefined,
        badgeTone: badgeToneRaw === 'brand' || badgeToneRaw === 'neutral' ? badgeToneRaw : undefined,
        solutionHighlight: pickOptionalString(rec, ['solutionHighlight'], '') || undefined,
        status: pickOptionalString(rec, ['status'], '') || undefined,
        filterTag: pickOptionalString(rec, ['filterTag'], '') || undefined,
        categoryLabel: pickOptionalString(rec, ['categoryLabel'], '') || undefined,
        tagline: pickOptionalString(rec, ['tagline'], '') || undefined,
        whatIBuilt: pickOptionalString(rec, ['whatIBuilt'], '') || undefined,
        features: featuresList && featuresList.length > 0 ? featuresList : undefined,
        architecture: architectureList && architectureList.length > 0 ? architectureList : undefined,
        keyImpact: keyImpactList && keyImpactList.length > 0 ? keyImpactList : undefined,
        demoUrl: pickOptionalString(rec, ['demoUrl'], '') || undefined,
      }
    }
  }

  return {
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_WORK_META.eyebrow),
    title: pickString(data, ['title', 'heading', 'headline'], DEFAULT_WORK_META.title),
    allFilterLabel: pickString(data, ['allFilterLabel', 'all_filter_label'], DEFAULT_WORK_META.allFilterLabel),
    filterTabs: pickStringArray(data.filterTabs ?? data.filter_tabs, DEFAULT_WORK_META.filterTabs),
    defaultVideoLabel: pickString(data, ['defaultVideoLabel', 'default_video_label'], DEFAULT_WORK_META.defaultVideoLabel),
    defaultLiveLabel: pickString(data, ['defaultLiveLabel', 'default_live_label'], DEFAULT_WORK_META.defaultLiveLabel),
    hideEmptyProjectsFallback: Boolean(data.hideEmptyProjectsFallback),
    projectOverrides,
  }
}

function normalizeReviewItems(rawList: unknown[], source: 'admin' | 'public'): ReviewItem[] {
  return rawList
    .map((entry, idx): ReviewItem | null => {
      const rec = asRecord(entry)
      if (!rec) return null
      const author = pickOptionalString(rec, ['author', 'name', 'client_name'])
      const quote = pickOptionalString(rec, ['quote', 'review', 'comment', 'message', 'body'])
      if (!author || !quote) return null
      const ratingNum = typeof rec.rating === 'number' ? rec.rating : Number(rec.rating)
      const rating = Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : 5
      const approved =
        typeof rec.is_approved === 'boolean'
          ? rec.is_approved
          : typeof rec.approved === 'boolean'
            ? rec.approved
            : source === 'admin'
      const company = pickOptionalString(rec, ['company', 'organization'], '') || undefined
      const projectTitle = pickOptionalString(rec, ['projectTitle', 'project_title'], '') || undefined
      const createdAt = pickOptionalString(rec, ['createdAt', 'created_at'], '') || undefined
      return {
        id: String(rec.id ?? `${source}-review-${idx}`),
        author,
        role: pickOptionalString(rec, ['role', 'title', 'designation'], 'Client'),
        ...(company ? { company } : {}),
        ...(projectTitle ? { projectTitle } : {}),
        rating,
        quote,
        approved,
        ...(createdAt ? { createdAt } : {}),
        source,
      }
    })
    .filter((item): item is ReviewItem => item !== null)
}

function normalizeReviews(raw: unknown): ReviewsContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_REVIEWS

  const rawItems = Array.isArray(data.items) ? data.items : []
  return {
    enabled: typeof data.enabled === 'boolean' ? data.enabled : DEFAULT_REVIEWS.enabled,
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_REVIEWS.eyebrow),
    title: pickString(data, ['title', 'heading'], DEFAULT_REVIEWS.title),
    subtitle: pickString(data, ['subtitle', 'description'], DEFAULT_REVIEWS.subtitle),
    ctaLabel: pickString(data, ['ctaLabel', 'cta_label'], DEFAULT_REVIEWS.ctaLabel),
    allowPublicSubmission:
      typeof data.allowPublicSubmission === 'boolean'
        ? data.allowPublicSubmission
        : typeof data.allow_public_submission === 'boolean'
          ? data.allow_public_submission
          : DEFAULT_REVIEWS.allowPublicSubmission,
    items: normalizeReviewItems(rawItems, 'admin'),
  }
}

function normalizeProcess(raw: unknown): ProcessContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_PROCESS

  const rawSteps = Array.isArray(data.steps) ? data.steps : []
  const steps: ProcessStep[] = rawSteps
    .map((entry, idx) => {
      const rec = asRecord(entry)
      if (!rec) return null
      const fallback = DEFAULT_PROCESS.steps[idx] ?? DEFAULT_PROCESS.steps[0]
      const title = pickOptionalString(rec, ['title', 'heading', 'name'])
      const body = pickOptionalString(rec, ['body', 'description', 'summary'])
      if (!title && !body) return null
      return {
        n: pickString(rec, ['n', 'number', 'step'], String(idx + 1).padStart(2, '0')),
        icon: pickString(rec, ['icon', 'iconName', 'icon_name'], fallback.icon),
        title: title || fallback.title,
        body: body || fallback.body,
      }
    })
    .filter((s): s is ProcessStep => s !== null)

  return {
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_PROCESS.eyebrow),
    title: pickString(data, ['title', 'heading', 'headline'], DEFAULT_PROCESS.title),
    subtitle: pickString(data, ['subtitle', 'subheadline', 'description'], DEFAULT_PROCESS.subtitle),
    steps: steps.length > 0 ? steps : DEFAULT_PROCESS.steps,
  }
}

function normalizeServiceItems(rawItems: unknown[]): ServiceItem[] {
  return rawItems
    .map((entry, idx) => {
      const rec = asRecord(entry)
      if (!rec) return null
      const fallback = DEFAULT_SERVICES.items[idx] ?? DEFAULT_SERVICES.items[0]
      const title = pickOptionalString(rec, ['title', 'name', 'heading'])
      const body = pickOptionalString(rec, ['body', 'description', 'summary'])
      if (!title && !body) return null
      const ctaUrl = pickOptionalString(rec, ['ctaUrl', 'cta_url', 'url'], '')
      return {
        icon: pickString(rec, ['icon', 'iconName', 'icon_name'], fallback.icon),
        title: title || fallback.title,
        body: body || fallback.body,
        tag: pickString(rec, ['tag', 'badge', 'label', 'pricingType', 'pricing_type'], fallback.tag),
        ...(ctaUrl ? { ctaUrl } : {}),
      }
    })
    .filter((item): item is ServiceItem => item !== null)
}

function normalizeServices(raw: unknown): ServicesContent {
  if (Array.isArray(raw)) {
    const items = normalizeServiceItems(raw)
    return { ...DEFAULT_SERVICES, items: items.length > 0 ? items : DEFAULT_SERVICES.items }
  }

  const data = asRecord(raw)
  if (!data) return DEFAULT_SERVICES

  const rawItems = data.items ?? data.services ?? data.cards ?? data.list
  const items = Array.isArray(rawItems) ? normalizeServiceItems(rawItems) : []

  return {
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_SERVICES.eyebrow),
    title: pickString(data, ['title', 'heading', 'headline'], DEFAULT_SERVICES.title),
    subtitle: pickString(data, ['subtitle', 'subheadline', 'description'], DEFAULT_SERVICES.subtitle),
    items: items.length > 0 ? items : DEFAULT_SERVICES.items,
  }
}

function normalizeStack(raw: unknown): StackContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_STACK

  const rawGroups = data.groups ?? data.tabs ?? data.categories
  const groups: StackGroup[] = []

  if (Array.isArray(rawGroups)) {
    for (const groupEntry of rawGroups) {
      const rec = asRecord(groupEntry)
      if (!rec) continue
      const category = pickOptionalString(rec, ['category', 'name', 'title', 'label'])
      if (!category) continue
      const rawItems = Array.isArray(rec.items) ? rec.items : []
      const items = rawItems
        .map((item) => {
          const itemRec = asRecord(item)
          if (!itemRec) return null
          const name = pickOptionalString(itemRec, ['name', 'title', 'label'])
          if (!name) return null
          return { name, icon: pickString(itemRec, ['icon', 'iconName', 'icon_name'], 'Braces') }
        })
        .filter((i): i is StackItem => i !== null)
      if (items.length === 0) continue
      const subtitle = pickOptionalString(rec, ['subtitle', 'description', 'summary'], '') || undefined
      const icon = pickOptionalString(rec, ['icon', 'iconName', 'icon_name'], '') || undefined
      const indexLabel = pickOptionalString(rec, ['indexLabel', 'index_label'], '') || undefined
      const specs = Array.isArray(rec.specs)
        ? rec.specs.map((s) => (typeof s === 'string' ? s.trim() : '')).filter(Boolean)
        : undefined
      groups.push({
        category,
        ...(indexLabel ? { indexLabel } : {}),
        ...(subtitle ? { subtitle } : {}),
        ...(icon ? { icon } : {}),
        items,
        ...(specs && specs.length > 0 ? { specs } : {}),
      })
    }
  } else if (Array.isArray(data.items)) {
    const grouped = new Map<string, StackItem[]>()
    for (const entry of data.items) {
      const rec = asRecord(entry)
      if (!rec) continue
      const name = pickOptionalString(rec, ['name', 'title', 'label'])
      if (!name) continue
      const category = pickString(rec, ['category', 'group', 'tab'], 'Full-Stack Web')
      const icon = pickString(rec, ['icon', 'iconName', 'icon_name'], 'Braces')
      const existing = grouped.get(category) ?? []
      existing.push({ name, icon })
      grouped.set(category, existing)
    }
    grouped.forEach((items, category) => groups.push({ category, items }))
  }

  return {
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_STACK.eyebrow),
    title: pickString(data, ['title', 'heading', 'headline'], DEFAULT_STACK.title),
    groups: groups.length > 0 ? groups : DEFAULT_STACK.groups,
  }
}

function normalizeAbout(raw: unknown): AboutContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_ABOUT

  let paragraphs = DEFAULT_ABOUT.paragraphs
  if (Array.isArray(data.paragraphs)) {
    const parsed = data.paragraphs.map((p) => (typeof p === 'string' ? p.trim() : '')).filter(Boolean)
    if (parsed.length > 0) paragraphs = parsed
  } else {
    const bio = pickOptionalString(data, ['bio', 'body', 'description', 'content'])
    if (bio) {
      const split = bio
        .split(/\r?\n\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
      if (split.length > 0) paragraphs = split
    } else {
      const numbered = [
        pickOptionalString(data, ['paragraph1', 'paragraph_1']),
        pickOptionalString(data, ['paragraph2', 'paragraph_2']),
        pickOptionalString(data, ['paragraph3', 'paragraph_3']),
      ].filter(Boolean)
      if (numbered.length > 0) paragraphs = numbered
    }
  }

  return {
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_ABOUT.eyebrow),
    title: pickString(data, ['title', 'headline', 'heading'], DEFAULT_ABOUT.title),
    paragraphs,
    bioHighlight: pickOptionalString(data, ['bioHighlight', 'bio_highlight', 'highlight'], DEFAULT_ABOUT.bioHighlight),
    headshotUrl: pickOptionalString(
      data,
      ['headshotUrl', 'headshot_url', 'imageUrl', 'image_url', 'avatarUrl', 'avatar_url'],
      '',
    ),
    headshotAlt: pickString(data, ['headshotAlt', 'headshot_alt', 'imageAlt', 'image_alt'], DEFAULT_ABOUT.headshotAlt),
    caption: pickString(data, ['caption', 'figcaption', 'locationCaption', 'location_caption'], DEFAULT_ABOUT.caption),
  }
}

function extractSocialUrl(data: UnknownRecord, platform: string): string {
  const direct = pickOptionalString(data, [`${platform}Url`, `${platform}_url`, platform])
  if (direct) return direct

  const nested = asRecord(data.socialLinks ?? data.social_links ?? data.socials)
  if (nested) {
    const fromObj = pickOptionalString(nested, [platform, `${platform}Url`, `${platform}_url`])
    if (fromObj) return fromObj
  }

  const list = data.socialLinks ?? data.social_links ?? data.socials
  if (Array.isArray(list)) {
    for (const item of list) {
      const rec = asRecord(item)
      if (!rec) continue
      const label = pickOptionalString(rec, ['platform', 'label', 'name', 'key']).toLowerCase()
      if (label === platform.toLowerCase()) {
        const url = pickOptionalString(rec, ['url', 'href', 'link', 'value'])
        if (url) return url
      }
    }
  }

  return ''
}

function normalizeSocialLinks(data: UnknownRecord, fallbacks: { githubUrl: string; linkedinUrl: string; email: string; whatsappUrl: string }): SocialLinkItem[] {
  const rawList = data.socialLinks ?? data.social_links ?? data.socials
  if (Array.isArray(rawList)) {
    const parsed = rawList
      .map((entry, idx) => {
        const rec = asRecord(entry)
        if (!rec) return null
        const label = pickOptionalString(rec, ['label', 'name', 'platform'])
        const url = pickOptionalString(rec, ['url', 'href', 'link', 'value'])
        if (!label || !url) return null
        const platform = pickString(rec, ['platform', 'key', 'label'], 'globe').toLowerCase()
        return {
          id: pickString(rec, ['id'], `${platform}-${idx}`),
          label,
          platform,
          url,
        }
      })
      .filter((item): item is SocialLinkItem => item !== null)

    if (parsed.length > 0) return parsed
  }

  return [
    { id: 'github', label: 'GitHub', platform: 'github', url: fallbacks.githubUrl },
    { id: 'linkedin', label: 'LinkedIn', platform: 'linkedin', url: fallbacks.linkedinUrl },
    { id: 'email', label: 'Email', platform: 'email', url: `mailto:${fallbacks.email}` },
    { id: 'whatsapp', label: 'WhatsApp', platform: 'whatsapp', url: fallbacks.whatsappUrl },
  ]
}

function normalizeFooter(raw: unknown): FooterContent {
  const data = asRecord(raw)
  if (!data) return DEFAULT_FOOTER

  const githubUrl = extractSocialUrl(data, 'github') || DEFAULT_FOOTER.githubUrl
  const linkedinUrl = extractSocialUrl(data, 'linkedin') || DEFAULT_FOOTER.linkedinUrl
  const whatsappUrl =
    pickOptionalString(data, ['whatsappUrl', 'whatsapp_url']) ||
    extractSocialUrl(data, 'whatsapp') ||
    DEFAULT_FOOTER.whatsappUrl
  const rawEmail = pickOptionalString(data, ['email', 'contactEmail', 'contact_email']) || extractSocialUrl(data, 'email')
  const email = rawEmail ? rawEmail.replace(/^mailto:/i, '') : DEFAULT_FOOTER.email

  return {
    eyebrow: pickString(data, ['eyebrow', 'kicker'], DEFAULT_FOOTER.eyebrow),
    title: pickString(data, ['title', 'headline', 'heading', 'ctaHeadline', 'cta_headline'], DEFAULT_FOOTER.title),
    subtitle: pickString(data, ['subtitle', 'subheadline', 'description', 'ctaSubtext', 'cta_subtext'], DEFAULT_FOOTER.subtitle),
    navCtaText: pickString(data, ['navCtaText', 'nav_cta_text'], DEFAULT_FOOTER.navCtaText),
    bookingCtaText: pickString(
      data,
      ['bookingCtaText', 'booking_cta_text', 'ctaText', 'cta_text', 'primaryCtaText', 'primary_cta_text'],
      DEFAULT_FOOTER.bookingCtaText,
    ),
    whatsappCtaText: pickString(data, ['whatsappCtaText', 'whatsapp_cta_text'], DEFAULT_FOOTER.whatsappCtaText),
    copyEmailText: pickString(data, ['copyEmailText', 'copy_email_text'], DEFAULT_FOOTER.copyEmailText),
    bookingUrl: (() => {
      const rawUrl = pickString(data, ['bookingUrl', 'booking_url', 'calUrl', 'cal_url'], DEFAULT_FOOTER.bookingUrl)
      return isPlaceholderBookingUrl(rawUrl) ? DEFAULT_BOOKING_URL : rawUrl
    })(),
    whatsappUrl,
    email,
    githubUrl,
    linkedinUrl,
    socialLinks: normalizeSocialLinks(data, { githubUrl, linkedinUrl, email, whatsappUrl }),
    headshotUrl: pickOptionalString(data, ['headshotUrl', 'headshot_url', 'avatarUrl', 'avatar_url'], ''),
    copyright: pickString(data, ['copyright', 'copyrightText', 'copyright_text'], DEFAULT_FOOTER.copyright),
  }
}

function normalizeCustomSections(raw: unknown): CustomSection[] {
  const list = Array.isArray(raw) ? raw : asRecord(raw)?.sections
  if (!Array.isArray(list)) return []

  return list
    .map((entry, idx) => {
      const rec = asRecord(entry)
      if (!rec) return null
      const title = pickOptionalString(rec, ['title', 'heading'])
      if (!title) return null
      const layoutRaw = pickOptionalString(rec, ['layout'], 'cards').toLowerCase()
      const layout: CustomSectionLayout = layoutRaw === 'stats' || layoutRaw === 'faq' ? layoutRaw : 'cards'
      const surfaceRaw = pickOptionalString(rec, ['surface'], idx % 2 === 0 ? 'white' : 'paper').toLowerCase()
      const surface: 'paper' | 'white' = surfaceRaw === 'paper' ? 'paper' : 'white'
      const rawItems = Array.isArray(rec.items) ? rec.items : []
      const items: CustomSectionItem[] = rawItems
        .map((itemEntry, itemIdx) => {
          const itemRec = asRecord(itemEntry)
          if (!itemRec) return null
          const itemTitle = pickOptionalString(itemRec, ['title', 'label', 'question'])
          const body = pickOptionalString(itemRec, ['body', 'answer', 'description', 'quote'])
          if (!itemTitle && !body) return null
          const subtitle = pickOptionalString(itemRec, ['subtitle', 'role', 'meta'], '')
          const badge = pickOptionalString(itemRec, ['badge', 'tag', 'value'], '')
          const url = pickOptionalString(itemRec, ['url', 'href', 'link'], '')
          return {
            id: pickString(itemRec, ['id'], `item-${idx}-${itemIdx}`),
            title: itemTitle,
            body,
            ...(subtitle ? { subtitle } : {}),
            ...(badge ? { badge } : {}),
            ...(url ? { url } : {}),
          }
        })
        .filter((i): i is CustomSectionItem => i !== null)

      return {
        id: pickString(rec, ['id'], `custom-section-${idx}`),
        eyebrow: pickOptionalString(rec, ['eyebrow', 'kicker'], 'CUSTOM'),
        title,
        subtitle: pickOptionalString(rec, ['subtitle', 'description'], ''),
        layout,
        surface,
        items,
      }
    })
    .filter((s): s is CustomSection => s !== null)
}

function normalizeProjectRow(row: UnknownRecord, idx: number): ProjectItem | null {
  if (row.is_published === false || row.is_active === false || row.visible === false) {
    return null
  }

  const title = pickOptionalString(row, ['title', 'name'])
  if (!title) return null

  const badge = pickString(row, ['status', 'badge', 'tag', 'status_badge', 'label'], 'PROJECT')
  const explicitTone = pickOptionalString(row, ['badge_tone', 'badgeTone'], '').toLowerCase()
  const inferredTone: 'brand' | 'neutral' =
    explicitTone === 'brand' || (!explicitTone && /live|beta|mvp|saas|featured/i.test(badge)) ? 'brand' : 'neutral'

  const categoryRaw = pickOptionalString(row, ['category'], '')
  const splitCategories = categoryRaw
    ? categoryRaw
        .split(/[,/]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : []
  const rawTags = pickStringArray(row.tags ?? row.categories ?? splitCategories, splitCategories.length > 0 ? splitCategories : ['Web'])
  const tags = Array.from(new Set([...splitCategories, ...rawTags])).filter(Boolean)
  const filterTag = pickOptionalString(row, ['filter_tag', 'filterTag'], '') || tags[0] || 'Web'
  const category = categoryRaw || tags[0] || 'Web'

  const chips = pickStringArray(row.chips ?? row.tech_stack ?? row.stack ?? row.technologies, [])
  const liveUrl = pickOptionalString(row, ['live_url', 'liveUrl', 'url', 'website_url'])
  const solution = pickOptionalString(row, ['solution', 'what_i_built', 'whatIBuilt', 'description', 'approach'], '')
  const impact = pickOptionalString(row, ['impact', 'tagline', 'result', 'outcome', 'summary'], '')
  const tagline = pickOptionalString(row, ['tagline'], '') || impact
  const whatIBuilt = pickOptionalString(row, ['what_i_built', 'whatIBuilt'], '') || solution
  const features = pickStringArray(row.features, [])
  const architecture = pickStringArray(row.architecture, [])
  const keyImpact = pickStringArray(row.key_impact ?? row.keyImpact, [])

  return {
    id: String(row.id ?? row.slug ?? `project-${idx}`),
    title,
    badge,
    status: badge,
    badgeTone: inferredTone,
    role: pickString(row, ['role', 'subtitle'], category),
    category,
    filterTag,
    tags: Array.from(new Set([filterTag, ...tags])).filter(Boolean),
    tagline,
    problem: pickOptionalString(row, ['problem', 'challenge', 'summary'], ''),
    solution,
    whatIBuilt,
    features,
    architecture,
    keyImpact,
    solutionHighlight: pickOptionalString(row, ['solution_highlight', 'solutionHighlight'], '') || undefined,
    impact,
    videoLabel: pickString(row, ['video_label', 'videoLabel', 'walkthrough_label'], 'View Case Study'),
    liveLabel: pickString(row, ['live_label', 'liveLabel'], 'Live Site'),
    loomUrl: pickOptionalString(row, ['loom_url', 'loomUrl', 'video_url', 'videoUrl'], ''),
    demoUrl: pickOptionalString(row, ['demo_url', 'demoUrl'], '') || undefined,
    previewType: pickOptionalString(row, ['preview_type', 'previewType', 'slug'], '') || undefined,
    imageUrl: pickOptionalString(row, ['image_url', 'imageUrl', 'thumbnail_url', 'thumbnailUrl', 'preview_image_url'], ''),
    chips,
    liveUrl: liveUrl || undefined,
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : idx + 1,
  }
}

function findProjectTemplateByTitle(title: string): ProjectItem | undefined {
  const lower = title.trim().toLowerCase()
  return DEFAULT_PROJECTS.find((tpl) => {
    const tplLower = tpl.title.toLowerCase()
    if (tplLower === lower) return true
    const prefix = tplLower.split('—')[0]?.trim()
    return Boolean(prefix && lower.includes(prefix))
  })
}

export async function fetchPortfolioData(): Promise<PortfolioData> {
  if (!supabase) {
    return DEFAULT_PORTFOLIO_DATA
  }

  try {
    const [contentResult, projectsResult, publicReviewsResult] = await Promise.all([
      supabase
        .from('site_content')
        .select('section_key, data')
        .in('section_key', [
          'site_meta',
          'seo_settings',
          'hero',
          'work',
          'process',
          'services',
          'stack',
          'about',
          'reviews',
          'footer',
          'custom_sections',
        ]),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false }),
    ])

    let siteMeta = DEFAULT_SITE_META
    let seoSettings = DEFAULT_SEO_SETTINGS
    let hero = DEFAULT_HERO
    let workMeta = DEFAULT_WORK_META
    let process = DEFAULT_PROCESS
    let services = DEFAULT_SERVICES
    let stack = DEFAULT_STACK
    let about = DEFAULT_ABOUT
    let reviews = DEFAULT_REVIEWS
    let footer = DEFAULT_FOOTER
    let customSections: CustomSection[] = []

    if (!contentResult.error && Array.isArray(contentResult.data)) {
      const sectionMap = new Map<string, unknown>()
      for (const row of contentResult.data) {
        if (row && typeof row.section_key === 'string') {
          sectionMap.set(row.section_key, row.data)
        }
      }

      if (sectionMap.has('site_meta')) siteMeta = normalizeSiteMeta(sectionMap.get('site_meta'))
      if (sectionMap.has('seo_settings')) seoSettings = normalizeSeoSettings(sectionMap.get('seo_settings'))
      if (sectionMap.has('hero')) hero = normalizeHero(sectionMap.get('hero'))
      if (sectionMap.has('work')) workMeta = normalizeWorkMeta(sectionMap.get('work'))
      if (sectionMap.has('process')) process = normalizeProcess(sectionMap.get('process'))
      if (sectionMap.has('services')) services = normalizeServices(sectionMap.get('services'))
      if (sectionMap.has('stack')) stack = normalizeStack(sectionMap.get('stack'))
      if (sectionMap.has('about')) about = normalizeAbout(sectionMap.get('about'))
      if (sectionMap.has('reviews')) reviews = normalizeReviews(sectionMap.get('reviews'))
      if (sectionMap.has('footer')) footer = normalizeFooter(sectionMap.get('footer'))
      if (sectionMap.has('custom_sections')) customSections = normalizeCustomSections(sectionMap.get('custom_sections'))
    } else if (contentResult.error) {
      console.warn('Supabase site_content fetch failed, using fallback content:', contentResult.error.message)
    }

    if (!publicReviewsResult.error && Array.isArray(publicReviewsResult.data)) {
      const approvedPublic = normalizeReviewItems(publicReviewsResult.data, 'public')
      if (approvedPublic.length > 0) {
        reviews = {
          ...reviews,
          items: [...reviews.items, ...approvedPublic],
        }
      }
    }

    const rawFooterBooking = isPlaceholderBookingUrl(footer.bookingUrl) ? '' : footer.bookingUrl
    const rawHeroBooking = isPlaceholderBookingUrl(hero.bookingUrl) ? '' : hero.bookingUrl
    const resolvedBookingUrl = rawFooterBooking || rawHeroBooking || DEFAULT_BOOKING_URL
    const resolvedHeadshotUrl = about.headshotUrl || footer.headshotUrl || ''

    hero = {
      ...hero,
      bookingUrl: rawHeroBooking || resolvedBookingUrl,
    }
    about = {
      ...about,
      headshotUrl: resolvedHeadshotUrl,
    }
    footer = {
      ...footer,
      bookingUrl: resolvedBookingUrl,
      headshotUrl: resolvedHeadshotUrl,
    }

    const hasSiteContent = !contentResult.error && Array.isArray(contentResult.data) && contentResult.data.length > 0

    let projects = DEFAULT_PROJECTS
    if (!projectsResult.error && Array.isArray(projectsResult.data)) {
      const normalized = projectsResult.data
        .map((row, idx) => {
          const rec = asRecord(row)
          return rec ? normalizeProjectRow(rec, idx) : null
        })
        .filter((p): p is ProjectItem => p !== null)

      if (normalized.length > 0) {
        projects = normalized
      } else if (workMeta.hideEmptyProjectsFallback) {
        // Respect when an admin explicitly deleted all projects from /admin.
        projects = []
      }
    } else if (projectsResult.error) {
      console.warn('Supabase projects fetch failed, using fallback projects:', projectsResult.error.message)
    }

    projects = projects.map((project) => {
      const override = workMeta.projectOverrides[project.id] ?? workMeta.projectOverrides[project.title]
      const template = findProjectTemplateByTitle(project.title)
      const status = override?.status || project.status || project.badge
      const filterTag = override?.filterTag || project.filterTag
      const roleDisplayCategory = project.role.includes('/') ? project.role : ''
      const category = override?.categoryLabel || roleDisplayCategory || template?.category || project.category
      const tagline = override?.tagline || project.tagline
      const whatIBuilt = override?.whatIBuilt || project.whatIBuilt
      const features =
        override?.features && override.features.length > 0
          ? override.features
          : project.features.length > 0
            ? project.features
            : (template?.features ?? [])
      const architecture =
        override?.architecture && override.architecture.length > 0
          ? override.architecture
          : project.architecture.length > 0
            ? project.architecture
            : (template?.architecture ?? [])
      const keyImpact =
        override?.keyImpact && override.keyImpact.length > 0
          ? override.keyImpact
          : project.keyImpact.length > 0
            ? project.keyImpact
            : (template?.keyImpact ?? [])
      return {
        ...project,
        status,
        badge: status,
        category,
        filterTag,
        tags: Array.from(new Set([filterTag, ...project.tags])).filter(Boolean),
        tagline,
        whatIBuilt,
        solution: whatIBuilt,
        features,
        architecture,
        keyImpact,
        demoUrl: override?.demoUrl || project.demoUrl || template?.demoUrl,
        previewType: project.previewType || template?.previewType,
        videoLabel: override?.videoLabel || (project.videoLabel !== 'View Case Study' ? project.videoLabel : workMeta.defaultVideoLabel),
        liveLabel: override?.liveLabel || project.liveLabel || workMeta.defaultLiveLabel,
        badgeTone: override?.badgeTone || project.badgeTone,
        solutionHighlight: override?.solutionHighlight || project.solutionHighlight,
      }
    })

    return { siteMeta, seoSettings, hero, workMeta, process, services, stack, about, reviews, footer, customSections, projects }
  } catch (err) {
    console.warn('Failed to load portfolio data from Supabase, using fallback content:', err)
    return DEFAULT_PORTFOLIO_DATA
  }
}

/* -------------------------- admin helpers -------------------------- */

export type SiteContentKey =
  | 'site_meta'
  | 'seo_settings'
  | 'hero'
  | 'work'
  | 'process'
  | 'services'
  | 'stack'
  | 'about'
  | 'reviews'
  | 'footer'
  | 'custom_sections'

export type AdminPortfolioState = {
  portfolio: PortfolioData
  isSiteContentEmpty: boolean
  isProjectsEmpty: boolean
}

export async function fetchAdminPortfolioState(): Promise<AdminPortfolioState> {
  const portfolio = await fetchPortfolioData()
  if (!supabase) {
    return { portfolio, isSiteContentEmpty: false, isProjectsEmpty: false }
  }

  const [contentRes, projectsRes] = await Promise.all([
    supabase.from('site_content').select('section_key'),
    supabase.from('projects').select('id'),
  ])

  const isSiteContentEmpty = !contentRes.error && Array.isArray(contentRes.data) && contentRes.data.length === 0
  const isProjectsEmpty = !projectsRes.error && Array.isArray(projectsRes.data) && projectsRes.data.length === 0

  return {
    portfolio: {
      ...portfolio,
      projects: isProjectsEmpty ? [] : portfolio.projects,
    },
    isSiteContentEmpty,
    isProjectsEmpty,
  }
}

export async function upsertSiteContentSection(sectionKey: SiteContentKey, data: unknown) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('site_content').upsert({ section_key: sectionKey, data }, { onConflict: 'section_key' })
  if (error) throw new Error(error.message)
}

export async function uploadPortfolioAsset(file: File, folder: 'headshots' | 'projects' | 'icons' | 'seo'): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png'
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  const filePath = `${folder}/${Date.now()}-${safeBase || 'asset'}.${ext}`

  const { error: uploadError } = await supabase.storage.from('portfolio-assets').upload(filePath, file, {
    cacheControl: '3600',
    upsert: true,
  })
  if (uploadError) throw new Error(uploadError.message)

  const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(filePath)
  return data.publicUrl
}

const PORTFOLIO_ASSETS_PUBLIC_MARKER = '/storage/v1/object/public/portfolio-assets/'

export async function deletePortfolioAssetByUrl(publicUrl: string): Promise<void> {
  if (!supabase || !publicUrl) return
  const markerIndex = publicUrl.indexOf(PORTFOLIO_ASSETS_PUBLIC_MARKER)
  if (markerIndex === -1) return

  const rawPath = publicUrl.slice(markerIndex + PORTFOLIO_ASSETS_PUBLIC_MARKER.length).split('?')[0]
  if (!rawPath) return

  try {
    const objectPath = decodeURIComponent(rawPath)
    await supabase.storage.from('portfolio-assets').remove([objectPath])
  } catch {
    // Ignore storage delete errors (e.g., if bucket RLS only allows upload/read) so metadata still clears.
  }
}

export type ProjectPayload = {
  title: string
  category: string
  tag: string
  role: string
  problem: string
  solution: string
  impact: string
  tech_stack: string[]
  live_url: string | null
  loom_url: string | null
  image_url: string | null
  sort_order: number
}

export function toProjectPayload(project: Omit<ProjectItem, 'id'>, sortOrder?: number): ProjectPayload {
  const categoryList = project.tags.length > 0 ? project.tags : [project.category || 'Web']
  return {
    title: project.title.trim(),
    category: categoryList.join(', '),
    tag: project.badge.trim() || 'PROJECT',
    role: project.role.trim(),
    problem: project.problem.trim(),
    solution: project.solution.trim(),
    impact: project.impact.trim(),
    tech_stack: project.chips.map((c) => c.trim()).filter(Boolean),
    live_url: project.liveUrl?.trim() || null,
    loom_url: project.loomUrl.trim() || null,
    image_url: project.imageUrl?.trim() || null,
    sort_order: sortOrder ?? project.sortOrder,
  }
}

export async function createProjectRow(payload: ProjectPayload): Promise<ProjectItem> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('projects').insert(payload).select('*').single()
  if (error) throw new Error(error.message)
  const normalized = normalizeProjectRow(data as UnknownRecord, payload.sort_order)
  if (!normalized) throw new Error('Created project returned unexpected shape.')
  return normalized
}

export async function updateProjectRow(id: string, payload: Partial<ProjectPayload>): Promise<ProjectItem> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('projects').update(payload).eq('id', id).select('*').single()
  if (error) throw new Error(error.message)
  const normalized = normalizeProjectRow(data as UnknownRecord, payload.sort_order ?? 1)
  if (!normalized) throw new Error('Updated project returned unexpected shape.')
  return normalized
}

export async function deleteProjectRow(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function persistProjectOrder(projects: ProjectItem[]): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  await Promise.all(
    projects.map(async (project, index) => {
      const { error } = await supabase!.from('projects').update({ sort_order: index + 1 }).eq('id', project.id)
      if (error) throw new Error(error.message)
    }),
  )
}

export async function seedDefaultProjects(): Promise<ProjectItem[]> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data: existingProjects, error: checkError } = await supabase.from('projects').select('*').order('sort_order', { ascending: true })
  if (checkError) throw new Error(checkError.message)

  if (existingProjects && existingProjects.length > 0) {
    return existingProjects
      .map((row, idx) => {
        const rec = asRecord(row)
        return rec ? normalizeProjectRow(rec, idx) : null
      })
      .filter((p): p is ProjectItem => p !== null)
  }

  const projectPayloads = DEFAULT_PROJECTS.map((p, index) => toProjectPayload(p, index + 1))
  const { data: inserted, error: projectsError } = await supabase.from('projects').insert(projectPayloads).select('*')
  if (projectsError) throw new Error(projectsError.message)

  const normalized = (Array.isArray(inserted) ? inserted : [])
    .map((row, idx) => {
      const rec = asRecord(row)
      return rec ? normalizeProjectRow(rec, idx) : null
    })
    .filter((p): p is ProjectItem => p !== null)

  // Preserve the default Walkthrough labels, Emerald badge tone, and bold solution highlights in site_content.work
  const { data: workRow } = await supabase.from('site_content').select('data').eq('section_key', 'work').maybeSingle()
  const currentWork = normalizeWorkMeta(workRow?.data)
  const overrides: Record<string, ProjectUiOverride> = { ...currentWork.projectOverrides }

  normalized.forEach((proj, idx) => {
    const def = DEFAULT_PROJECTS[idx]
    if (def) {
      overrides[proj.id] = {
        videoLabel: def.videoLabel,
        liveLabel: def.liveLabel,
        badgeTone: def.badgeTone,
        solutionHighlight: def.solutionHighlight,
        status: def.status,
        filterTag: def.filterTag,
        categoryLabel: def.category,
        tagline: def.tagline,
        whatIBuilt: def.whatIBuilt,
        features: def.features,
        architecture: def.architecture,
        keyImpact: def.keyImpact,
        demoUrl: def.demoUrl,
      }
    }
  })

  await upsertSiteContentSection('work', {
    ...currentWork,
    filterTabs: ['SaaS', 'Web', 'AI & Automation'],
    hideEmptyProjectsFallback: false,
    projectOverrides: overrides,
  })

  return normalized.map((proj, idx) => {
    const def = DEFAULT_PROJECTS[idx]
    return def
      ? {
          ...proj,
          status: def.status,
          badge: def.status,
          category: def.category,
          filterTag: def.filterTag,
          tags: def.tags,
          tagline: def.tagline,
          whatIBuilt: def.whatIBuilt,
          solution: def.whatIBuilt,
          features: def.features,
          architecture: def.architecture,
          keyImpact: def.keyImpact,
          demoUrl: def.demoUrl,
          videoLabel: def.videoLabel,
          liveLabel: def.liveLabel,
          badgeTone: def.badgeTone,
          solutionHighlight: def.solutionHighlight,
        }
      : proj
  })
}

export async function seedInitialPortfolioData(): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const siteContentRows = [
    { section_key: 'site_meta', data: DEFAULT_SITE_META },
    { section_key: 'seo_settings', data: DEFAULT_SEO_SETTINGS },
    { section_key: 'hero', data: DEFAULT_HERO },
    { section_key: 'work', data: DEFAULT_WORK_META },
    { section_key: 'process', data: DEFAULT_PROCESS },
    { section_key: 'services', data: DEFAULT_SERVICES },
    { section_key: 'stack', data: DEFAULT_STACK },
    { section_key: 'about', data: DEFAULT_ABOUT },
    { section_key: 'reviews', data: DEFAULT_REVIEWS },
    { section_key: 'footer', data: DEFAULT_FOOTER },
    { section_key: 'custom_sections', data: { sections: [] } },
  ]

  const { error: contentError } = await supabase
    .from('site_content')
    .upsert(siteContentRows, { onConflict: 'section_key' })
  if (contentError) throw new Error(contentError.message)

  await seedDefaultProjects()
}

export async function importPortfolioBackup(data: PortfolioData): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const siteContentRows = [
    { section_key: 'site_meta', data: data.siteMeta },
    { section_key: 'seo_settings', data: data.seoSettings ?? DEFAULT_SEO_SETTINGS },
    { section_key: 'hero', data: data.hero },
    { section_key: 'work', data: data.workMeta },
    { section_key: 'process', data: data.process },
    { section_key: 'services', data: data.services },
    { section_key: 'stack', data: data.stack },
    { section_key: 'about', data: data.about },
    { section_key: 'reviews', data: data.reviews ?? DEFAULT_REVIEWS },
    { section_key: 'footer', data: data.footer },
    { section_key: 'custom_sections', data: { sections: data.customSections } },
  ]

  const { error } = await supabase.from('site_content').upsert(siteContentRows, { onConflict: 'section_key' })
  if (error) throw new Error(error.message)
}

/* ------------------------- reviews helpers ------------------------- */

export async function submitPublicReview(input: {
  author: string
  role: string
  company?: string
  projectTitle?: string
  rating: number
  quote: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!supabase) {
    return { ok: false, error: 'Database is not connected.' }
  }
  const { error } = await supabase.from('reviews').insert({
    author: input.author.trim(),
    role: input.role.trim() || 'Client',
    company: input.company?.trim() || null,
    project_title: input.projectTitle?.trim() || null,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    quote: input.quote.trim(),
    is_approved: false,
  })
  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true }
}

export async function fetchPublicReviewsForAdmin(): Promise<{ tableExists: boolean; rows: ReviewItem[] }> {
  if (!supabase) return { tableExists: false, rows: [] }
  const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false })
  if (error) {
    return { tableExists: false, rows: [] }
  }
  return {
    tableExists: true,
    rows: Array.isArray(data) ? normalizeReviewItems(data, 'public') : [],
  }
}

export async function setPublicReviewApproval(id: string, isApproved: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('reviews').update({ is_approved: isApproved }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deletePublicReviewRow(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/* -------------------------- leads helpers -------------------------- */

export async function submitLead(input: {
  name: string
  email: string
  projectType: string
  message: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!supabase) {
    return { ok: false, error: 'Database is not connected.' }
  }
  const { error } = await supabase.from('leads').insert({
    name: input.name.trim(),
    email: input.email.trim(),
    project_type: input.projectType.trim() || 'Other',
    message: input.message.trim(),
    status: 'New',
  })
  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true }
}

export async function fetchLeadsForAdmin(): Promise<{ tableExists: boolean; rows: LeadItem[] }> {
  if (!supabase) return { tableExists: false, rows: [] }
  const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false })
  if (error) {
    return { tableExists: false, rows: [] }
  }
  const rows: LeadItem[] = (Array.isArray(data) ? data : []).map((row) => {
    const rec = row as UnknownRecord
    const statusRaw = pickString(rec, ['status'], 'New')
    const status: LeadStatus = statusRaw === 'Replied' || statusRaw === 'Archived' ? statusRaw : 'New'
    return {
      id: String(rec.id ?? ''),
      name: pickString(rec, ['name'], 'Visitor'),
      email: pickString(rec, ['email'], ''),
      projectType: pickString(rec, ['project_type', 'projectType'], 'Other'),
      message: pickString(rec, ['message'], ''),
      status,
      createdAt: pickString(rec, ['created_at', 'createdAt'], new Date().toISOString()),
    }
  })
  return { tableExists: true, rows }
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('leads').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteLeadRow(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('leads').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/* ------------------------ analytics helpers ------------------------ */

let resolvedAnalyticsLabelCol: 'target_name' | 'label' | null = null

export function trackAnalyticsEvent(eventType: AnalyticsEventType, targetName: string): void {
  if (!supabase) return
  const client = supabase
  const value = targetName.slice(0, 120)

  const sendInsert = async () => {
    const primaryCol = resolvedAnalyticsLabelCol ?? 'target_name'
    const fallbackCol: 'target_name' | 'label' = primaryCol === 'target_name' ? 'label' : 'target_name'

    const { error } = await client.from('analytics_events').insert({
      event_type: eventType,
      [primaryCol]: value,
    })

    if (!error) {
      resolvedAnalyticsLabelCol = primaryCol
      return
    }

    const msg = `${error.code ?? ''} ${error.message ?? ''}`
    if (error.code === 'PGRST204' || msg.includes(primaryCol)) {
      const { error: fallbackError } = await client.from('analytics_events').insert({
        event_type: eventType,
        [fallbackCol]: value,
      })
      if (!fallbackError) {
        resolvedAnalyticsLabelCol = fallbackCol
      }
    }
  }

  try {
    void sendInsert().catch(() => undefined)
  } catch {
    // Fail silently if offline or analytics_events table is missing
  }
}

export async function fetchAnalyticsSummary(days = 30): Promise<AnalyticsSummary> {
  const empty: AnalyticsSummary = {
    tableExists: false,
    totalViews: 0,
    ctaClicks: 0,
    projectClicks: 0,
    topItems: [],
  }
  if (!supabase) return empty

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  const { data, error } = await supabase
    .from('analytics_events')
    .select('*')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(5000)

  if (error || !Array.isArray(data)) {
    return empty
  }

  let totalViews = 0
  let ctaClicks = 0
  let projectClicks = 0
  const counts = new Map<string, AnalyticsBreakdownItem>()

  for (const row of data) {
    const rec = row as UnknownRecord
    const eventType = pickString(rec, ['event_type'], '') as AnalyticsEventType
    const targetName = pickString(rec, ['target_name', 'label', 'target', 'page'], 'Unknown')

    if (eventType === 'page_view') totalViews += 1
    else if (eventType === 'cta_click') ctaClicks += 1
    else if (eventType === 'project_click') projectClicks += 1

    if (eventType === 'cta_click' || eventType === 'project_click') {
      const key = `${eventType}::${targetName}`
      const existing = counts.get(key)
      if (existing) {
        existing.count += 1
      } else {
        counts.set(key, { label: targetName, eventType, count: 1 })
      }
    }
  }

  const topItems = Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  return {
    tableExists: true,
    totalViews,
    ctaClicks,
    projectClicks,
    topItems,
  }
}

/* -------------------------- admin bookings -------------------------- */

export type AdminBookingStatus = 'Accepted' | 'Pending' | 'Cancelled'

export type AdminBookingItem = {
  id: string
  uid: string
  title: string
  clientName: string
  clientEmail: string
  startTime: string
  endTime: string
  status: AdminBookingStatus
  rawStatus: string
  joinUrl: string
}

export async function fetchAdminBookings(accessToken: string): Promise<AdminBookingItem[]> {
  if (!accessToken) {
    throw new Error('Admin session expired. Please log in again.')
  }

  const res = await fetch('/api/admin/bookings', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  })

  const payload = (await res.json().catch(() => null)) as
    | { bookings?: AdminBookingItem[]; error?: string }
    | null

  if (!res.ok) {
    throw new Error(payload?.error || `Failed to load bookings (HTTP ${res.status}).`)
  }

  return Array.isArray(payload?.bookings) ? payload.bookings : []
}

async function postAdminBookingAction(
  accessToken: string,
  uid: string,
  action: 'cancel' | 'reschedule',
  body: Record<string, unknown>,
  fallbackError: string,
): Promise<void> {
  if (!accessToken) {
    throw new Error('Admin session expired. Please log in again.')
  }

  const res = await fetch(`/api/admin/bookings/${encodeURIComponent(uid)}/${action}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  })

  const payload = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
  if (!res.ok) {
    throw new Error(payload?.error || `${fallbackError} (HTTP ${res.status}).`)
  }
}

export async function cancelAdminBooking(
  accessToken: string,
  uid: string,
  cancellationReason?: string,
): Promise<void> {
  await postAdminBookingAction(
    accessToken,
    uid,
    'cancel',
    { cancellationReason: cancellationReason?.trim() || 'Cancelled by host' },
    'Failed to cancel booking',
  )
}

export async function rescheduleAdminBooking(
  accessToken: string,
  uid: string,
  startIsoUtc: string,
  reschedulingReason?: string,
): Promise<void> {
  await postAdminBookingAction(
    accessToken,
    uid,
    'reschedule',
    {
      start: startIsoUtc,
      reschedulingReason: reschedulingReason?.trim() || 'Rescheduled by host',
    },
    'Failed to reschedule booking',
  )
}
