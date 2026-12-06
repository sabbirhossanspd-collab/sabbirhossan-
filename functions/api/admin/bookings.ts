interface Env {
  CAL_API_KEY?: string
  SUPABASE_URL?: string
  SUPABASE_ANON_KEY?: string
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_ANON_KEY?: string
  ADMIN_EMAIL?: string
}

interface CfContext {
  request: Request
  env: Env
}

declare const process:
  | {
      env?: Record<string, string | undefined>
    }
  | undefined

type NormalizedBookingStatus = 'Accepted' | 'Pending' | 'Cancelled'

export interface NormalizedBooking {
  id: string
  uid: string
  title: string
  clientName: string
  clientEmail: string
  startTime: string
  endTime: string
  status: NormalizedBookingStatus
  rawStatus: string
  joinUrl: string
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  })
}

function readEnv(env: Env, key: keyof Env): string {
  const procVal = typeof process !== 'undefined' ? process.env?.[key] : undefined
  const cfVal = env[key]
  return (procVal || cfVal || '').trim()
}

function asRecord(val: unknown): Record<string, unknown> | null {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : null
}

function asString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function isHttpUrl(val: string): boolean {
  return /^https?:\/\//i.test(val)
}

function normalizeStatus(raw: string): NormalizedBookingStatus {
  const lower = raw.toLowerCase()
  if (lower.includes('cancel') || lower.includes('reject')) {
    return 'Cancelled'
  }
  if (lower.includes('pending') || lower.includes('awaiting') || lower.includes('unconfirmed')) {
    return 'Pending'
  }
  return 'Accepted'
}

function extractJoinUrl(booking: Record<string, unknown>): string {
  const directMeeting = asString(booking.meetingUrl)
  if (isHttpUrl(directMeeting)) return directMeeting

  const metadata = asRecord(booking.metadata)
  const metaVideo = metadata ? asString(metadata.videoCallUrl) : ''
  if (isHttpUrl(metaVideo)) return metaVideo

  if (typeof booking.location === 'string' && isHttpUrl(booking.location.trim())) {
    return booking.location.trim()
  }

  const locRec = asRecord(booking.location)
  if (locRec) {
    const locUrl = asString(locRec.url) || asString(locRec.link) || asString(locRec.meetingUrl)
    if (isHttpUrl(locUrl)) return locUrl
  }

  if (Array.isArray(booking.references)) {
    for (const ref of booking.references) {
      const refRec = asRecord(ref)
      if (!refRec) continue
      const refUrl = asString(refRec.meetingUrl) || asString(refRec.url)
      if (isHttpUrl(refUrl)) return refUrl
    }
  }

  return ''
}

function normalizeCalBooking(rawItem: unknown, idx: number): NormalizedBooking | null {
  const item = asRecord(rawItem)
  if (!item) return null

  const attendees = Array.isArray(item.attendees) ? item.attendees.map(asRecord).filter(Boolean) : []
  const primaryAttendee = attendees[0] ?? null
  const responses = asRecord(item.responses)
  const respName = responses ? asRecord(responses.name) : null
  const respEmail = responses ? asRecord(responses.email) : null

  const clientName =
    asString(primaryAttendee?.name) ||
    asString(respName?.value) ||
    asString(item.clientName) ||
    'Guest'

  const clientEmail =
    asString(primaryAttendee?.email) ||
    asString(respEmail?.value) ||
    asString(item.clientEmail) ||
    ''

  const startTime = asString(item.start) || asString(item.startTime)
  const endTime = asString(item.end) || asString(item.endTime)
  const rawStatus = asString(item.status) || 'accepted'
  const id = String(item.id ?? item.uid ?? `booking-${idx}`)
  const uid = asString(item.uid) || id

  return {
    id,
    uid,
    title: asString(item.title) || 'Discovery Call',
    clientName,
    clientEmail,
    startTime,
    endTime,
    status: normalizeStatus(rawStatus),
    rawStatus,
    joinUrl: extractJoinUrl(item),
  }
}

export const onRequest = async (context: CfContext): Promise<Response> => {
  const { request, env } = context

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  // 1. Verify existing Supabase admin authentication
  const authHeader = request.headers.get('Authorization') || ''
  const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i)
  const accessToken = tokenMatch?.[1]?.trim() || ''
  if (!accessToken) {
    return jsonResponse({ error: 'Missing admin authentication token.' }, 401)
  }

  const supabaseUrl = (readEnv(env, 'SUPABASE_URL') || readEnv(env, 'VITE_SUPABASE_URL')).replace(/\/+$/, '')
  const supabaseAnonKey = readEnv(env, 'SUPABASE_ANON_KEY') || readEnv(env, 'VITE_SUPABASE_ANON_KEY')

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ error: 'Server Supabase credentials are not configured.' }, 500)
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
      return jsonResponse({ error: 'Unauthorized admin session.' }, 401)
    }

    const user = asRecord(await authRes.json())
    const userId = asString(user?.id)
    const userEmail = asString(user?.email)
    const expectedAdminEmail = readEnv(env, 'ADMIN_EMAIL')

    if (!userId) {
      return jsonResponse({ error: 'Unauthorized admin session.' }, 401)
    }
    if (expectedAdminEmail && userEmail.toLowerCase() !== expectedAdminEmail.toLowerCase()) {
      return jsonResponse({ error: 'Forbidden.' }, 403)
    }
  } catch {
    return jsonResponse({ error: 'Unable to verify admin session.' }, 401)
  }

  // 2. Read server-only CAL_API_KEY and call Cal.com v2 API
  const calApiKey = readEnv(env, 'CAL_API_KEY')
  if (!calApiKey) {
    return jsonResponse(
      { error: 'CAL_API_KEY is not set. Add it to your Cloudflare Pages environment variables.' },
      503,
    )
  }

  try {
    const calRes = await fetch('https://api.cal.com/v2/bookings', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${calApiKey}`,
        'cal-api-version': '2024-08-13',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    })

    const calJson = asRecord(await calRes.json().catch(() => null))
    if (!calRes.ok) {
      const errMsg =
        asString(asRecord(calJson?.error)?.message) ||
        asString(calJson?.message) ||
        `Cal.com API responded with status ${calRes.status}`
      return jsonResponse({ error: errMsg }, 502)
    }

    const rawData = calJson?.data
    const rawList = Array.isArray(rawData)
      ? rawData
      : Array.isArray(asRecord(rawData)?.bookings)
        ? (asRecord(rawData)?.bookings as unknown[])
        : Array.isArray(calJson?.bookings)
          ? (calJson?.bookings as unknown[])
          : []

    const bookings = rawList
      .map((entry, idx) => normalizeCalBooking(entry, idx))
      .filter((item): item is NormalizedBooking => item !== null)

    return jsonResponse({ bookings }, 200)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch Cal.com bookings.'
    return jsonResponse({ error: message }, 502)
  }
}
