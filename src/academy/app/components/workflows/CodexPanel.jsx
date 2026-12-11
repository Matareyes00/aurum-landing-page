import { useMemo, useState } from 'react'
import { IconSearch } from '../../icons'
import { CODEX_PANEL, ENUM_LABELS } from '../../copy'

export default function CodexPanel({ tags, selectedId, onSelect, counts = {} }) {
  const t = CODEX_PANEL
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return tags
    return tags.filter((tag) => [tag.label, tag.category, tag.definition, tag.useWhen, tag.doNotUseWhen].some((value) => value?.toLowerCase().includes(needle)))
  }, [query, tags])

  const groups = useMemo(() => filtered.reduce((result, tag) => {
    result[tag.category] ||= []
    result[tag.category].push(tag)
    return result
  }, {}), [filtered])

  const selected = tags.find((tag) => tag.id === selectedId)

  return (
    <div className="codex-panel">
      <label className="codex-search">
        <IconSearch size={15} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
      </label>
      <div className="codex-groups">
        {Object.entries(groups).map(([category, entries]) => (
          <section className="codex-group" key={category}>
            <h3>{category}</h3>
            {entries.map((tag) => (
              <button
                className={`codex-tag ${selectedId === tag.id ? 'is-selected' : ''}`}
                key={tag.id}
                type="button"
                onClick={() => onSelect?.(tag)}
              >
                <span>{tag.label}</span>
                {counts[tag.id] ? <small>×{counts[tag.id]}</small> : null}
              </button>
            ))}
          </section>
        ))}
        {!filtered.length ? <p className="wf-muted">{t.empty}</p> : null}
      </div>
      {selected ? (
        <div className="codex-detail">
          <span>{selected.category}</span>
          <h3>{selected.label}</h3>
          {selected.defaultSeverity ? <em className={`codex-severity sev-${selected.defaultSeverity}`}>{t.defaultSeverity} · {ENUM_LABELS[selected.defaultSeverity] || selected.defaultSeverity}</em> : null}
          <dl>
            <div><dt>{t.definition}</dt><dd>{selected.definition}</dd></div>
            <div><dt>{t.useWhen}</dt><dd>{selected.useWhen}</dd></div>
            <div><dt>{t.doNotUseWhen}</dt><dd>{selected.doNotUseWhen}</dd></div>
          </dl>
        </div>
      ) : null}
    </div>
  )
}
