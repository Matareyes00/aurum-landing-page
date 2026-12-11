import { describe, expect, it } from 'vitest'
import certificates from './certificates.json'
import { DOMAINS, LEVELS, PUBLIC_FIELDS, findCertificate, idFromLocation, publicCertificate, statusOf } from './registry'

describe('certificate registry', () => {
  it('reads the ID from the path or from the query', () => {
    expect(idFromLocation({ pathname: '/verify/AQS1-C001-07-K4P9', search: '' })).toBe('AQS1-C001-07-K4P9')
    expect(idFromLocation({ pathname: '/verify/', search: '?id=aqs1-c001-07-k4p9' })).toBe('AQS1-C001-07-K4P9')
    expect(idFromLocation({ pathname: '/verify/', search: '' })).toBe('')
    expect(idFromLocation({ pathname: '/verify/<script>', search: '' })).toBe('invalid')
  })

  it('finds only IDs that are in the registry', () => {
    expect(findCertificate('AQS1-C000-00-SMPL')?.status).toBe('sample')
    expect(findCertificate('AQS1-C001-07-K4P9')).toBeNull()
  })

  it('issues certificates by domain and level, and never shows a field outside the public list', () => {
    for (const entry of certificates) {
      expect(Object.keys(entry).filter((key) => !PUBLIC_FIELDS.includes(key)), entry.id).toEqual([])
      expect(LEVELS[entry.level], entry.id).toBeTypeOf('string')
      expect(DOMAINS[entry.domain], entry.id).toBeTypeOf('string')
    }
    const leaked = publicCertificate({ id: 'X', domain: 'sample', client: 'Someone', pack: 'p-v1', project: 'P', scores: { gold: 90, annotation: 80, by_client: 1 } })
    expect(leaked).toEqual({ id: 'X', domain: 'sample', scores: { gold: 90, annotation: 80 } })
  })

  it('expires a valid certificate after its end date', () => {
    const certificate = { status: 'valid', valid_until: '2027-02-04' }
    expect(statusOf(certificate, new Date('2027-02-04T12:00:00Z'))).toBe('valid')
    expect(statusOf(certificate, new Date('2027-02-05T12:00:00Z'))).toBe('expired')
    expect(statusOf({ status: 'revoked', valid_until: '2099-01-01' })).toBe('revoked')
  })
})
