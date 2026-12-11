/**
 * Lead capture for the public pages (pilot requests and Academy applications).
 *
 * Each form has its own endpoint (a Formspree form URL, see README.md):
 * `VITE_PILOT_FORM_URL` and `VITE_APPLY_FORM_URL`. With an endpoint the form
 * POSTs JSON there and the service stores the contact. Without it, the form
 * falls back to opening the visitor's email app.
 */
export const CONTACT_EMAIL = 'hello@aurumvisual.com'

const ENDPOINTS = {
  'pilot-request': import.meta.env.VITE_PILOT_FORM_URL || '',
  'academy-application': import.meta.env.VITE_APPLY_FORM_URL || '',
}

export function formEndpoint(kind) {
  return ENDPOINTS[kind] || ''
}

/** POST the lead as JSON. Resolves on 2xx, rejects otherwise. */
export async function submitLead(kind, values) {
  const response = await fetch(formEndpoint(kind), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ form: kind, ...values }),
  })
  if (!response.ok) throw new Error(`Form endpoint answered ${response.status}`)
}

/** `mailto:` link with the given lines as the body. */
export function leadMailto(subject, lines = []) {
  const body = lines.filter(Boolean).join('\n')
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
}
