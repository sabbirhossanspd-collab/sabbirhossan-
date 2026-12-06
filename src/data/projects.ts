export type PortfolioProjectData = {
  id: string
  title: string
  category: string
  filterTag: 'SaaS' | 'Web' | 'AI & Automation'
  status: string
  image: string
  liveUrl: string
  demoUrl?: string
  tagline: string
  problem: string
  whatIBuilt: string
  features: string[]
  architecture?: string[]
  keyImpact?: string[]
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
  {
    id: 'ai-shopkeeper',
    title: 'AI Shopkeeper — Messenger Vision & Auto-Order Bot',
    category: 'AI / n8n',
    filterTag: 'AI & Automation',
    status: 'Live Workflow',
    image: '/projects/ai-shopkeeper.webp',
    liveUrl: '',
    demoUrl: '#demo-placeholder',
    tagline:
      'Automated Facebook Messenger sales assistant that identifies products from customer screenshots using AI Vision and logs confirmed orders straight into Google Sheets.',
    problem:
      'F-commerce sellers lose hours replying manually to "Price please?" and product screenshots on Facebook Messenger, causing slow response times, missed late-night leads, and manual order-entry errors.',
    whatIBuilt:
      'Built an end-to-end n8n automation connected directly to the Meta Graph API. When a buyer sends a message or product image, the workflow identifies the item, quotes accurate pricing/stock, collects delivery details, and logs confirmed orders automatically.',
    features: [],
    architecture: [
      'Meta Graph API Webhook captures incoming Messenger text and image attachments in real time.',
      'Router separates text queries from product images; images pass through AI Vision to extract SKU/product attributes.',
      'Knowledge lookup matches product details, pricing, and delivery charges.',
      'AI Agent replies naturally in Bangla/English, confirms name, phone, and address, then appends a structured row to Google Sheets and notifies the shop owner.',
    ],
    keyImpact: [
      '24/7 instant replies under 5 seconds',
      'Zero manual copy-pasting of customer addresses',
      'Ready-to-dispatch order sheets',
    ],
    techStack: ['n8n', 'Meta Graph API', 'OpenAI Vision / Gemini API', 'Webhooks', 'Google Sheets API'],
  },
  {
    id: 'ai-rag-support',
    title: '24/7 AI RAG Support & Lead Qualification Agent',
    category: 'AI / RAG',
    filterTag: 'AI & Automation',
    status: 'Automation MVP',
    image: '/projects/ai-rag-support.webp',
    liveUrl: '',
    demoUrl: '#demo-placeholder',
    tagline:
      'Custom knowledge-base AI assistant powered by vector search that answers business-specific questions accurately, qualifies inbound leads, and books discovery calls.',
    problem:
      'Service businesses and SaaS teams repeatedly answer the same pricing, onboarding, and FAQ questions while losing high-intent visitors who leave before scheduling a call.',
    whatIBuilt:
      'Engineered a Retrieval-Augmented Generation (RAG) agent grounded strictly in company PDFs, SOPs, and service docs. It answers accurately without hallucinating, asks qualifying questions (budget, timeline, need), and routes qualified leads directly to Cal.com.',
    features: [],
    architecture: [
      'Document ingestion pipeline chunks company PDFs/FAQs into embeddings stored in Supabase pgvector.',
      'User query triggers semantic vector search to retrieve top relevant context snippets.',
      'LLM generates grounded responses with strict fallback rules when info is unavailable.',
      'Function-calling tool captures lead info into the CRM/Supabase and returns a live Cal.com booking slot.',
    ],
    keyImpact: [
      'Eliminates repetitive Tier-1 support tickets',
      'Filters out unqualified inquiries before hitting the calendar',
      'Captures leads across time zones automatically',
    ],
    techStack: ['Next.js', 'Supabase (pgvector)', 'OpenAI / Claude API', 'n8n', 'Cal.com API'],
  },
  {
    id: 'ai-invoice-reconciliation',
    title: 'AI Invoice & Expense Reconciliation Pipeline',
    category: 'AI / Finance',
    filterTag: 'AI & Automation',
    status: 'Automation MVP',
    image: '/projects/ai-invoice-reconciliation.webp',
    liveUrl: '',
    demoUrl: '#demo-placeholder',
    tagline:
      'Automated document-parsing workflow that extracts line items from supplier bills, PDF receipts, and courier CSVs into clean accounting ledgers.',
    problem:
      'Small e-commerce and agency founders waste hours every week manually typing supplier invoices, ad-spend receipts, and courier payout reports into spreadsheets—leading to reconciliation errors and blind cash flow.',
    whatIBuilt:
      'Combined accounting domain logic with AI document parsing to automate bookkeeping prep. Uploading a receipt, PDF invoice, or CSV triggers structured JSON extraction, category tagging, and automated ledger syncing.',
    features: [],
    architecture: [
      'Trigger watches a dedicated upload folder, email attachment, or webhook endpoint.',
      'AI Vision / Document Parser extracts vendor name, invoice date, line items, tax/VAT, and total amount into strict JSON schema.',
      'Validation layer checks for duplicate invoice numbers, flags missing totals, and maps expenses to accounting categories (COGS, Ads, Logistics, Ops).',
      'Clean entries sync to Supabase/Google Sheets with an exception alert for human review only when confidence is low.',
    ],
    keyImpact: [
      'Cuts weekly bookkeeping prep time dramatically',
      'Enforces clean COGS vs. operating expense categorization',
      'Maintains audit-ready financial records',
    ],
    techStack: ['n8n', 'Gemini / OpenAI Structured Outputs', 'Supabase', 'Google Sheets API', 'Cron Jobs'],
  },
]
