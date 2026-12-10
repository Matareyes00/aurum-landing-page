import { SeverityBadge } from './SeverityBadge'
import { cx } from './cx'

const fmt = (s) => {
  const m = Math.floor(s / 60)
  const sec = (s % 60).toFixed(2).padStart(5, '0')
  return `${String(m).padStart(2, '0')}:${sec}`
}

/**
 * Línea de tiempo de pasos de un clip (Segment QC): una pista con los
 * segmentos coloreados por severidad y la lista de pasos debajo.
 * `segments`: [{ id, start, end, label, severity? }] en segundos.
 */
export function SegmentTimeline({ title, duration, segments, showList = true, className }) {
  return (
    <figure className={cx('ds-timeline', className)} style={{ margin: 0 }}>
      {title && (
        <figcaption className="ds-timeline-head">
          <span className="ds-meta">{title}</span>
          <span className="ds-meta">{fmt(duration)}</span>
        </figcaption>
      )}
      <div className="ds-timeline-track" aria-hidden="true">
        {segments.map((seg) => (
          <span
            key={seg.id}
            className={cx('ds-timeline-seg', seg.severity && `ds-timeline-seg--${seg.severity}`)}
            style={{ left: `${(seg.start / duration) * 100}%`, width: `${((seg.end - seg.start) / duration) * 100}%` }}
          />
        ))}
      </div>
      {showList && (
        <ol className="ds-timeline-list">
          {segments.map((seg) => (
            <li key={seg.id} className="ds-timeline-item">
              <span className="ds-meta">
                {fmt(seg.start)}–{fmt(seg.end)}
              </span>
              <span>{seg.label}</span>
              {seg.severity ? <SeverityBadge level={seg.severity} /> : <span />}
            </li>
          ))}
        </ol>
      )}
    </figure>
  )
}
