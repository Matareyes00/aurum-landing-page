// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

async function load(url) {
  vi.resetModules()
  vi.stubEnv('VITE_BOOKING_URL', url)
  return (await import('./BookCall')).BookCall
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('BookCall', () => {
  it('writes to hello@ when no booking URL is set', async () => {
    const BookCall = await load('')
    render(<BookCall />)
    expect(screen.getByRole('link', { name: 'Book a call' }).getAttribute('href')).toMatch(/^mailto:hello@aurumvisual\.com/)
  })

  it('loads the calendar only after the button is pressed', async () => {
    const BookCall = await load('https://calendly.com/example/intro')
    render(<BookCall />)
    expect(document.querySelector('iframe')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Book a call' }))
    expect(document.querySelector('iframe').getAttribute('src')).toBe('https://calendly.com/example/intro')
  })

  it('links out for a booking page that is not Calendly', async () => {
    const BookCall = await load('https://cal.example.com/aurum')
    render(<BookCall />)
    expect(screen.getByRole('link', { name: 'Book a call' }).getAttribute('href')).toBe('https://cal.example.com/aurum')
  })
})
