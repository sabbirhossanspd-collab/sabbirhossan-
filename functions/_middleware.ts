interface Env {
  SUPABASE_URL?: string
  SUPABASE_ANON_KEY?: string
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_ANON_KEY?: string
}

interface CfContext {
  request: Request
  env: Env
  next: () => Promise<Response>
}

interface HTMLRewriterElement {
  setAttribute(name: string, value: string): HTMLRewriterElement
  setInnerContent(content: string): HTMLRewriterElement
}

declare class HTMLRewriter {
  on(
    selector: string,
    handlers: { element?: (el: HTMLRewriterElement) => void },
  ): HTMLRewriter
  transform(response: Response): Response
}

interface SiteContentRow {
  section_key: string
  data: Record<string, unknown> | null
}

function isStaticAssetPath(pathname: string): boolean {
  if (pathname.startsWith('/assets/') || pathname.startsWith('/api/')) {
    return true
  }
  const lastSegment = pathname.split('/').pop() ?? ''
  return lastSegment.includes('.') && !lastSegment.endsWith('.html')
}

function toAbsoluteUrl(value: string, origin: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('/')) return `${origin}${trimmed}`
  return `${origin}/${trimmed}`
}

function stringField(
  obj: Record<string, unknown> | null | undefined,
  key: string,
): string {
  const val = obj?.[key]
  return typeof val === 'string' ? val.trim() : ''
}

export const onRequest = async (context: CfContext): Promise<Response> => {
  const { request, env } = context

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return context.next()
  }

  const url = new URL(request.url)
  if (isStaticAssetPath(url.pathname)) {
    return context.next()
  }

  const response = await context.next()
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('text/html')) {
    return response
  }

  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '')
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim()

  if (!supabaseUrl || !supabaseAnonKey) {
    return response
  }

  try {
    const endpoint = `${supabaseUrl}/rest/v1/site_content?select=section_key,data&section_key=in.(seo_settings,site_meta)`
    const apiRes = await fetch(endpoint, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(2000),
    })

    if (!apiRes.ok) {
      return response
    }

    const rows = (await apiRes.json()) as SiteContentRow[]
    if (!Array.isArray(rows) || rows.length === 0) {
      return response
    }

    const seoRow = rows.find((r) => r.section_key === 'seo_settings')?.data ?? null
    const metaRow = rows.find((r) => r.section_key === 'site_meta')?.data ?? null

    const siteTitle = stringField(seoRow, 'siteTitle') || stringField(metaRow, 'siteTitle')
    const metaDescription = stringField(seoRow, 'metaDescription')
    const ogImageUrl = toAbsoluteUrl(stringField(seoRow, 'ogImageUrl'), url.origin)
    const faviconUrl = stringField(seoRow, 'faviconUrl')

    if (!siteTitle && !metaDescription && !ogImageUrl && !faviconUrl) {
      return response
    }

    let rewriter = new HTMLRewriter()

    if (siteTitle) {
      rewriter = rewriter
        .on('title', {
          element(el) {
            el.setInnerContent(siteTitle)
          },
        })
        .on('meta[property="og:title"]', {
          element(el) {
            el.setAttribute('content', siteTitle)
          },
        })
        .on('meta[name="twitter:title"]', {
          element(el) {
            el.setAttribute('content', siteTitle)
          },
        })
    }

    if (metaDescription) {
      rewriter = rewriter
        .on('meta[name="description"]', {
          element(el) {
            el.setAttribute('content', metaDescription)
          },
        })
        .on('meta[property="og:description"]', {
          element(el) {
            el.setAttribute('content', metaDescription)
          },
        })
        .on('meta[name="twitter:description"]', {
          element(el) {
            el.setAttribute('content', metaDescription)
          },
        })
    }

    if (ogImageUrl) {
      rewriter = rewriter
        .on('meta[property="og:image"]', {
          element(el) {
            el.setAttribute('content', ogImageUrl)
          },
        })
        .on('meta[name="twitter:image"]', {
          element(el) {
            el.setAttribute('content', ogImageUrl)
          },
        })
    }

    if (faviconUrl) {
      rewriter = rewriter.on('link[rel="icon"]', {
        element(el) {
          el.setAttribute('href', faviconUrl)
        },
      })
    }

    const transformed = rewriter.transform(response)
    const headers = new Headers(transformed.headers)
    headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
    return new Response(transformed.body, {
      status: transformed.status,
      statusText: transformed.statusText,
      headers,
    })
  } catch {
    return response
  }
}
