import { describe, expect, it } from 'vitest'
import { findCertificate, idFromLocation, statusOf } from './registry'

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

  it('expires a valid certificate after its end date', () => {
    const certificate = { status: 'valid', valid_until: '2027-02-04' }
    expect(statusOf(certificate, new Date('2027-02-04T12:00:00Z'))).toBe('valid')
    expect(statusOf(certificate, new Date('2027-02-05T12:00:00Z'))).toBe('expired')
    expect(statusOf({ status: 'revoked', valid_until: '2099-01-01' })).toBe('revoked')
  })
})
