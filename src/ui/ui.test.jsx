import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { useState } from 'react'
import { Button, Input, Select, Modal, ProgressBar, SegmentTimeline, SeverityBadge, Stepper, Table, Tag } from './index'

describe('sistema de diseño · componentes base', () => {
  it('Button deshabilita y marca aria-busy al cargar', () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Enviar</Button>)
    const btn = screen.getByRole('button', { name: 'Enviar' })
    expect(btn).toHaveProperty('disabled', true)
    expect(btn.getAttribute('aria-busy')).toBe('true')
  })

  it('Input conecta label, ayuda y error', () => {
    render(<Input label="Clip ID" hint="ayuda" error="No existe" />)
    const input = screen.getByLabelText('Clip ID')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    const describedBy = input.getAttribute('aria-describedby')
    expect(document.getElementById(describedBy).textContent).toBe('No existe')
    expect(screen.queryByText('ayuda')).toBeNull()
  })

  it('Select muestra placeholder y opciones', () => {
    render(<Select label="Tipo" placeholder="Elegí" options={[{ value: 'a', label: 'Segment QC' }]} />)
    expect(screen.getByLabelText('Tipo').querySelectorAll('option')).toHaveLength(2)
  })

  it('SeverityBadge no depende solo del color', () => {
    render(<SeverityBadge level="major" count={2} />)
    expect(screen.getByText('Major')).toBeTruthy()
    expect(screen.getByText('2')).toBeTruthy()
  })

  it('Tag interactivo es un toggle con aria-pressed', () => {
    const onClick = vi.fn()
    render(<Tag onClick={onClick} selected>egocentric</Tag>)
    const tag = screen.getByRole('button', { name: 'egocentric' })
    expect(tag.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(tag)
    expect(onClick).toHaveBeenCalled()
  })

  it('Table permite seleccionar filas con teclado', () => {
    const onRowClick = vi.fn()
    render(<Table columns={[{ key: 'clip', header: 'Clip' }]} rows={[{ id: '1', clip: 'a' }]} onRowClick={onRowClick} />)
    fireEvent.keyDown(screen.getByText('a').closest('tr'), { key: 'Enter' })
    expect(onRowClick).toHaveBeenCalledWith({ id: '1', clip: 'a' })
  })

  it('Stepper marca el paso actual', () => {
    render(<Stepper steps={[{ id: 'a', label: 'Uno' }, { id: 'b', label: 'Dos' }]} current={1} />)
    expect(screen.getByText('Dos').closest('li').getAttribute('aria-current')).toBe('step')
  })

  it('ProgressBar acota el valor', () => {
    render(<ProgressBar value={140} label="Clips" />)
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
  })

  it('Modal cierra con Escape y devuelve el foco', () => {
    function Demo() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>abrir</button>
          <Modal open={open} onClose={() => setOpen(false)} title="Hallazgo">
            <input aria-label="nota" />
          </Modal>
        </>
      )
    }
    render(<Demo />)
    const opener = screen.getByText('abrir')
    opener.focus()
    fireEvent.click(opener)
    expect(screen.getByRole('dialog', { name: 'Hallazgo' })).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('SegmentTimeline lista los pasos con tiempo y severidad', () => {
    const { container } = render(<SegmentTimeline duration={20} segments={[{ id: 's1', start: 2, end: 6.5, label: 'Pick up kettle', severity: 'major' }]} />)
    const view = within(container)
    expect(view.getByText('Pick up kettle')).toBeTruthy()
    expect(view.getByText('00:02.00–00:06.50')).toBeTruthy()
    expect(view.getByText('Major')).toBeTruthy()
  })
})
