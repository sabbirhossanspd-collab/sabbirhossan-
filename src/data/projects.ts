export type PortfolioProjectData = {
  id: string
  title: string
  category: string
  filterTag: 'SaaS' | 'Web'
  status: string
  image: string
  liveUrl: string
  tagline: string
  problem: string
  whatIBuilt: string
  features: string[]
  techStack: string[]
}

export const PROJECTS: PortfolioProjectData[] = [
  {
    id: 'truemarginhub',
    title: 'TrueMarginHub — Profit & Margin Analytics SaaS for E-Commerce',
    category: 'SaaS / Full-Stack',
    filterTag: 'SaaS',
    status: 'Live Beta',
    image: '/projects/truemarginhub.webp',
    liveUrl: 'https://www.truemarginhub.store/',
    tagline:
      'Bilingual (EN/BN) unit-economics platform that reconciles courier COD returns, ad spend, and COGS into real net profit.',
    problem:
      'Online sellers track gross sales but lose money blindly to COD return losses, courier fees, and daily Meta ad spend scattered across spreadsheets.',
    whatIBuilt:
      'Engineered a full-stack multi-module SaaS platform with Google OAuth, an interactive pre-signup profit calculator, and a real-time reconciliation engine built specifically for local e-commerce workflows.',
    features: [
      'SKU & Historical COGS Registry: Track per-unit product and packaging costs without corrupting past profit history.',
      'Courier Reconciliation: Sync or import CSV order data from Steadfast, Pathao, RedX, and Paperfly with status filters (Delivered, Pending, Returned).',
      'Ad Spend & Expense Ledger: Log daily Meta Ads and fixed operational costs directly into the True Margin waterfall.',
      'Bilingual UI & Admin Console: Seamless English/Bangla switching with centralized platform management.',
    ],
    techStack: ['Next.js', 'Tailwind CSS', 'Supabase', 'Google OAuth', 'Courier APIs / CSV Parser'],
  },
  {
    id: 'tech-dots',
    title: 'Tech Dots — Conversion-Focused Agency Website & Custom CMS',
    category: 'Web / Custom CMS',
    filterTag: 'Web',
    status: 'Client Delivery',
    image: '/projects/techdots.webp',
    liveUrl: '', // Add Tech Dots live URL here
    tagline:
      'High-contrast digital agency storefront backed by a custom no-code admin dashboard for content, case studies, and lead management.',
    problem:
      'Growing agencies waste time relying on developers for simple updates to pricing packages, portfolio case studies, or blog posts—and lose leads without a centralized inbox.',
    whatIBuilt:
      'Designed and deployed a fast, trust-driven agency website paired with a lightweight custom CMS so the team can manage the entire site and incoming consultation requests from one dashboard.',
    features: [
      'Custom Content & Leads CMS: Full CRUD admin panel to publish blog articles, edit service packages/pricing, and reorder featured work dynamically.',
      'Lead Capture Pipeline: Integrated consultation booking forms and direct WhatsApp CTAs synced straight to the admin inbox.',
      'Proof-First Layout: Structured around ROI metrics, case study badges, and transparent pricing to maximize inbound audits.',
    ],
    techStack: ['Next.js', 'Tailwind CSS', 'Supabase', 'Custom Admin CMS'],
  },
  {
    id: 'pharmakhata',
    title: 'PharmaKhata — Lightweight Pharmacy Management PWA & Super Admin',
    category: 'SaaS / PWA',
    filterTag: 'SaaS',
    status: 'Product MVP',
    image: '/projects/pharmakhata.webp',
    liveUrl: '', // Add PharmaKhata live URL here
    tagline:
      'Installable bilingual (EN/BN) Progressive Web App designed to stop medicine expiry losses and digitize daily pharmacy operations.',
    problem:
      'Local pharmacies rely on paper notebooks, losing thousands monthly to expired stock, uncollected customer dues, and missed supplier return windows—while heavy desktop ERP software is too complex to adopt.',
    whatIBuilt:
      'Built a mobile-first, zero-Play-Store PWA with 6 practical daily workflows plus a Super Admin analytics portal to monitor signups, traffic sources, and pharmacy subscriptions.',
    features: [
      'Expiry & Dead Stock Control: 30/60/90-day expiry alerts, supplier return tracking, and 60+ day dead-stock identification.',
      '1-Click WhatsApp Retention: Automated refill reminders and credit due follow-ups directly via WhatsApp.',
      'Daily Operations Suite: Short-list demand log, supplier/MR bill tracker, generic medicine lookup, and daily cashbook with CSV export.',
      'Super Admin Portal: Real-time visitor-to-signup conversion tracking, device/source analytics, and 1-click trial/subscription controls.',
    ],
    techStack: ['Next.js (PWA)', 'Tailwind CSS', 'Supabase', 'WhatsApp Deep-Link'],
  },
]
