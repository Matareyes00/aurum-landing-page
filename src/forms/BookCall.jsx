import { useState } from 'react'
import { Button, Modal } from '../ui'
import { cx } from '../ui/cx'
import { leadMailto } from './submitLead'

/** Scheduling page (Calendly). Without it, the button opens an email instead. */
export const BOOKING_URL = import.meta.env.VITE_BOOKING_URL || ''

const canEmbed = /^https:\/\/calendly\.com\//.test(BOOKING_URL)

/**
 * "Book a call" button. With a Calendly URL it opens the calendar in a modal
 * (the iframe only loads when the modal opens); with any other URL it links
 * out; with none it writes to hello@.
 */
export function BookCall({ label = 'Book a call', subject = 'Aurum — book a call', variant = 'secondary', size = 'md' }) {
  const [open, setOpen] = useState(false)
  const linkClass = cx('ds-btn', `ds-btn--${variant}`, `ds-btn--${size}`)

  if (!BOOKING_URL) {
    return <a className={linkClass} href={leadMailto(subject)}>{label}</a>
  }
  if (!canEmbed) {
    return <a className={linkClass} href={BOOKING_URL} target="_blank" rel="noopener noreferrer">{label}</a>
  }
  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)}>{label}</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={label}
        size="lg"
        footer={<a className="ds-btn ds-btn--ghost ds-btn--sm" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Open in a new tab</a>}
      >
        <iframe className="book-call-frame" src={BOOKING_URL} title="Pick a time for a call" loading="lazy" />
      </Modal>
    </>
  )
}
