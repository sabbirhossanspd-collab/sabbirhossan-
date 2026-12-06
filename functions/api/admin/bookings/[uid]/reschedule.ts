import {
  CAL_API_BASE,
  CAL_API_VERSION,
  asRecord,
  asString,
  extractCalErrorMessage,
  getCalApiKey,
  jsonResponse,
  parseUidParam,
  verifyAdminRequest,
  type CfContext,
} from '../../../../_shared/calAdmin'

export const onRequest = async (context: CfContext<{ uid?: string }>): Promise<Response> => {
  const { request, env, params } = context

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const authCheck = await verifyAdminRequest(request, env)
  if (!authCheck.ok) return authCheck.response

  const keyCheck = getCalApiKey(env)
  if (!keyCheck.ok) return keyCheck.response

  const uid = parseUidParam(params)
  if (!uid) {
    return jsonResponse({ error: 'Invalid booking UID.' }, 400)
  }

  const body = asRecord(await request.json().catch(() => null))
  const startRaw = asString(body?.start)
  if (!startRaw || Number.isNaN(Date.parse(startRaw))) {
    return jsonResponse({ error: 'Please select a valid date and time.' }, 400)
  }

  const newStartIsoUtc = new Date(startRaw).toISOString()
  const reason = asString(body?.reschedulingReason || body?.reason) || 'Rescheduled by host'

  try {
    const calRes = await fetch(`${CAL_API_BASE}/bookings/${encodeURIComponent(uid)}/reschedule`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${keyCheck.key}`,
        'cal-api-version': CAL_API_VERSION,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        start: newStartIsoUtc,
        reschedulingReason: reason,
      }),
      signal: AbortSignal.timeout(8000),
    })

    const calJson = asRecord(await calRes.json().catch(() => null))
    if (!calRes.ok) {
      const status = calRes.status >= 400 && calRes.status < 500 ? calRes.status : 502
      return jsonResponse({ error: extractCalErrorMessage(calJson, calRes.status) }, status)
    }

    return jsonResponse({ ok: true, data: calJson?.data ?? null }, 200)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reschedule booking.'
    return jsonResponse({ error: message }, 502)
  }
}
