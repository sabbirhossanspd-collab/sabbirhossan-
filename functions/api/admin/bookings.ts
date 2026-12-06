import {
  CAL_API_BASE,
  CAL_API_VERSION,
  asRecord,
  asString,
  extractCalErrorMessage,
  getCalApiKey,
  jsonResponse,
  verifyAdminRequest,
  type CfContext,
} from '../../_shared/calAdmin'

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

  const authCheck = await verifyAdminRequest(request, env)
  if (!authCheck.ok) return authCheck.response

  const keyCheck = getCalApiKey(env)
  if (!keyCheck.ok) return keyCheck.response

  try {
    const calRes = await fetch(`${CAL_API_BASE}/bookings`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${keyCheck.key}`,
        'cal-api-version': CAL_API_VERSION,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    })

    const calJson = asRecord(await calRes.json().catch(() => null))
    if (!calRes.ok) {
      return jsonResponse({ error: extractCalErrorMessage(calJson, calRes.status) }, 502)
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
