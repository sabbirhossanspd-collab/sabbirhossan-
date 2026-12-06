export interface CalEnv {
  CAL_API_KEY?: string
  SUPABASE_URL?: string
  SUPABASE_ANON_KEY?: string
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_ANON_KEY?: string
  ADMIN_EMAIL?: string
}

export interface CfContext<Params = Record<string, string | string[]>> {
  request: Request
  env: CalEnv
  params: Params
}

declare const process:
  | {
      env?: Record<string, string | undefined>
    }
  | undefined

export const CAL_API_BASE = 'https://api.cal.com/v2'
export const CAL_API_VERSION = '2024-08-13'

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  })
}

export function readEnv(env: CalEnv, key: keyof CalEnv): string {
  const procVal = typeof process !== 'undefined' ? process.env?.[key] : undefined
  const cfVal = env[key]
  return (procVal || cfVal || '').trim()
}

export function asRecord(val: unknown): Record<string, unknown> | null {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : null
}

export function asString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function verifyAdminRequest(
  request: Request,
  env: CalEnv,
): Promise<{ ok: true } | { ok: false; response: Response }> {
  const authHeader = request.headers.get('Authorization') || ''
  const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i)
  const accessToken = tokenMatch?.[1]?.trim() || ''
  if (!accessToken) {
    return { ok: false, response: jsonResponse({ error: 'Missing admin authentication token.' }, 401) }
  }

  const supabaseUrl = (readEnv(env, 'SUPABASE_URL') || readEnv(env, 'VITE_SUPABASE_URL')).replace(/\/+$/, '')
  const supabaseAnonKey = readEnv(env, 'SUPABASE_ANON_KEY') || readEnv(env, 'VITE_SUPABASE_ANON_KEY')

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      ok: false,
      response: jsonResponse({ error: 'Server Supabase credentials are not configured.' }, 500),
    }
  }

  try {
    const authRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(4000),
    })

    if (!authRes.ok) {
      return { ok: false, response: jsonResponse({ error: 'Unauthorized admin session.' }, 401) }
    }

    const user = asRecord(await authRes.json())
    const userId = asString(user?.id)
    const userEmail = asString(user?.email)
    const expectedAdminEmail = readEnv(env, 'ADMIN_EMAIL')

    if (!userId) {
      return { ok: false, response: jsonResponse({ error: 'Unauthorized admin session.' }, 401) }
    }
    if (expectedAdminEmail && userEmail.toLowerCase() !== expectedAdminEmail.toLowerCase()) {
      return { ok: false, response: jsonResponse({ error: 'Forbidden.' }, 403) }
    }

    return { ok: true }
  } catch {
    return { ok: false, response: jsonResponse({ error: 'Unable to verify admin session.' }, 401) }
  }
}

export function getCalApiKey(env: CalEnv): { ok: true; key: string } | { ok: false; response: Response } {
  const key = readEnv(env, 'CAL_API_KEY')
  if (!key) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'CAL_API_KEY is not set. Add it to your Cloudflare Pages environment variables.' },
        503,
      ),
    }
  }
  return { ok: true, key }
}

export function extractCalErrorMessage(calJson: Record<string, unknown> | null, fallbackStatus: number): string {
  const errorObj = asRecord(calJson?.error)
  const detailsObj = asRecord(errorObj?.details)
  const directError = typeof calJson?.error === 'string' ? calJson.error.trim() : ''

  return (
    asString(detailsObj?.message) ||
    asString(errorObj?.message) ||
    asString(calJson?.message) ||
    directError ||
    `Cal.com API responded with status ${fallbackStatus}`
  )
}

export function parseUidParam(params: Record<string, string | string[]> | undefined): string {
  const raw = params?.uid
  const uid = Array.isArray(raw) ? raw[0] ?? '' : raw ?? ''
  const trimmed = uid.trim()
  if (!trimmed || !/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return ''
  }
  return trimmed
}
