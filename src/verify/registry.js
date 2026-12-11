import certificates from './certificates.json'

/** The registry is a static file: a founder adds an entry, the other checks it, then it ships. */

export const LEVELS = {
  'qc-reviewer-l1': 'QC Reviewer L1 — calibrated',
  'annotator-l1': 'Annotator L1 — calibrated',
  completion: 'Completion',
}

export const TRACKS = {
  t1: 'T1 Egocentric data & QC',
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
  return certificates.find((certificate) => certificate.id === id) || null
}
