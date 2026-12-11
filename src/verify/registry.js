import certificates from './certificates.json'

/** The registry is a static file: a founder adds an entry, the other checks it, then it ships. */

export const LEVELS = {
  foundations: 'Foundations',
  'reviewer-l1': 'Reviewer L1 — calibrated',
  'annotator-l1': 'Annotator L1 — calibrated',
  l2: 'L2 — calibrated',
}

/** A certificate is issued per domain. A domain is a field of work, never a client or a project. */
export const DOMAINS = {
  sample: 'Sample domain',
}

/**
 * The only fields a certificate can show. Anything else in the registry file
 * (a project, a pack, a client) is dropped before it reaches the page.
 */
export const PUBLIC_FIELDS = ['id', 'holder', 'level', 'domain', 'scores', 'assessment', 'issued', 'valid_until', 'status', 'framework']

export function publicCertificate(entry) {
  const certificate = Object.fromEntries(PUBLIC_FIELDS.filter((field) => field in entry).map((field) => [field, entry[field]]))
  if (entry.scores) certificate.scores = { gold: entry.scores.gold, annotation: entry.scores.annotation }
  return certificate
}

export const FRAMEWORK_NOTE =
  'Assessed under AQS-01, Aurum’s internal quality framework. AQS-01 is not an external accreditation.'

const ID_PATTERN = /^AQS1-C\d{3}-\d{2}-[A-Z0-9]{4}$/

/** Read the ID from `/verify/<id>` or from `/verify/?id=<id>`. */
export function idFromLocation({ pathname, search }) {
  const fromQuery = new URLSearchParams(search).get('id')
  const fromPath = pathname.split('/').filter(Boolean)[1]
  const raw = (fromQuery || fromPath || '').trim().toUpperCase()
  return ID_PATTERN.test(raw) ? raw : raw ? 'invalid' : ''
}

/** `valid` becomes `expired` on its own once `valid_until` has passed. */
export function statusOf(certificate, today = new Date()) {
  if (certificate.status !== 'valid') return certificate.status
  return today.toISOString().slice(0, 10) > certificate.valid_until ? 'expired' : 'valid'
}

export function findCertificate(id) {
  const entry = certificates.find((certificate) => certificate.id === id)
  return entry ? publicCertificate(entry) : null
}
