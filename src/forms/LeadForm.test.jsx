// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'

const FIELDS = [
  { name: 'name', label: 'Name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'data', label: 'Data type', type: 'select', placeholder: 'Choose one', options: [{ value: 'ego', label: 'Egocentric video' }] },
]

async function loadForm(endpoint) {
  vi.resetModules()
  vi.stubEnv('VITE_PILOT_FORM_URL', endpoint)
  return (await import('./LeadForm')).LeadForm
}

function renderForm(LeadForm) {
  render(<LeadForm kind="pilot-request" subject="Pilot request" fields={FIELDS} submitLabel="Send" successTitle="Request received." successBody="Thanks." />)
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('LeadForm', () => {
  it('blocks submit and shows errors when required fields are missing or invalid', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    renderForm(await loadForm('https://formspree.io/f/test'))
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'not-an-email' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByText('Enter your name.')).toBeTruthy()
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('posts the lead as JSON and confirms', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    renderForm(await loadForm('https://formspree.io/f/test'))
    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'ada@example.com' } })
    fireEvent.change(screen.getByLabelText(/Data type/), { target: { value: 'ego' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByText('Request received.')).toBeTruthy())
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://formspree.io/f/test')
    expect(JSON.parse(init.body)).toEqual({ form: 'pilot-request', Name: 'Ada', Email: 'ada@example.com', 'Data type': 'Egocentric video' })
  })

  it('keeps the form and shows the contact email when the endpoint fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    renderForm(await loadForm('https://formspree.io/f/test'))
    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'ada@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('hello@aurumvisual.com'))
  })

  it('says it opens the email app when no endpoint is configured', async () => {
    renderForm(await loadForm(''))
    expect(screen.getByText('Opens your email app with these details.')).toBeTruthy()
  })
})
