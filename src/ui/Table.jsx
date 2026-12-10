import { cx } from './cx'

/**
 * Tabla de datos. `columns`: [{ key, header, align?, mono?, render? }].
 * `rows`: objetos con `id`. `onRowClick` hace filas navegables con teclado.
 */
export function Table({ caption, columns, rows, onRowClick, selectedId, empty = 'Sin datos', className }) {
  return (
    <div className={cx('ds-table-wrap', className)}>
      <table className="ds-table">
        {caption && <caption className="ds-table-caption">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className={cx(col.align === 'end' && 'is-end')}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td className="ds-table-empty" colSpan={columns.length}>
                {empty}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr
              key={row.id}
              className={cx(onRowClick && 'is-clickable', row.id === selectedId && 'is-selected', row.error && 'has-error')}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onRowClick(row)
                      }
                    }
                  : undefined
              }
              aria-selected={onRowClick ? row.id === selectedId : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} className={cx(col.align === 'end' && 'is-end', col.mono && 'is-mono')}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
