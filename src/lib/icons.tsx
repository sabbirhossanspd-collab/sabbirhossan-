import type { ComponentType } from 'react'
import {
  Atom,
  BarChart3,
  Bot,
  Boxes,
  Braces,
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Flame,
  GitBranch,
  Globe,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Network,
  PenTool,
  Plug,
  Rocket,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Table,
  Terminal,
  TrendingUp,
  Triangle,
  Webhook,
  Wind,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react'
import { GithubIcon, InstagramIcon, LinkedinIcon, WhatsappIcon, XIcon, YoutubeIcon } from '../components/BrandIcons'

export type PortfolioIconComponent = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>

export const PORTFOLIO_ICON_OPTIONS = [
  'Braces',
  'Atom',
  'FileCode2',
  'Code2',
  'Terminal',
  'Wind',
  'Database',
  'Triangle',
  'Workflow',
  'Network',
  'Webhook',
  'Bot',
  'BrainCircuit',
  'Sparkles',
  'Cpu',
  'Zap',
  'Plug',
  'MessageSquare',
  'Mail',
  'LayoutDashboard',
  'Globe',
  'Layers',
  'Boxes',
  'Cloud',
  'Server',
  'Shield',
  'GitBranch',
  'BarChart3',
  'TrendingUp',
  'Rocket',
  'Flame',
  'Smartphone',
  'Wrench',
  'PenTool',
  'Table',
  'Github',
  'Linkedin',
  'Whatsapp',
  'X',
  'Youtube',
  'Instagram',
] as const

const ICON_MAP: Record<string, PortfolioIconComponent> = {
  braces: Braces,
  atom: Atom,
  filecode2: FileCode2,
  code2: Code2,
  terminal: Terminal,
  wind: Wind,
  database: Database,
  triangle: Triangle,
  workflow: Workflow,
  network: Network,
  webhook: Webhook,
  bot: Bot,
  braincircuit: BrainCircuit,
  sparkles: Sparkles,
  cpu: Cpu,
  zap: Zap,
  plug: Plug,
  messagesquare: MessageSquare,
  mail: Mail,
  layoutdashboard: LayoutDashboard,
  globe: Globe,
  layers: Layers,
  boxes: Boxes,
  cloud: Cloud,
  server: Server,
  shield: Shield,
  gitbranch: GitBranch,
  barchart3: BarChart3,
  trendingup: TrendingUp,
  rocket: Rocket,
  flame: Flame,
  smartphone: Smartphone,
  wrench: Wrench,
  pentool: PenTool,
  table: Table,
  github: GithubIcon as PortfolioIconComponent,
  githubicon: GithubIcon as PortfolioIconComponent,
  linkedin: LinkedinIcon as PortfolioIconComponent,
  whatsapp: WhatsappIcon as PortfolioIconComponent,
  x: XIcon as PortfolioIconComponent,
  youtube: YoutubeIcon as PortfolioIconComponent,
  instagram: InstagramIcon as PortfolioIconComponent,
}

export function isCustomIconUrl(icon: string): boolean {
  const trimmed = icon.trim()
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  )
}

export function renderPortfolioIcon(iconName: string, size = 20, fallback: keyof typeof ICON_MAP = 'braces') {
  const trimmed = iconName.trim()
  if (isCustomIconUrl(trimmed)) {
    return (
      <img
        src={trimmed}
        alt=""
        className="object-contain"
        style={{ width: size, height: size }}
      />
    )
  }

  const normalized = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '')
  const Icon = ICON_MAP[normalized] ?? ICON_MAP[fallback] ?? Braces
  return <Icon size={size} strokeWidth={1.75} />
}
