import { useState } from 'react'
import { WORKSPACE } from '../../copy'

/**
 * Text first: the clip is not requested until the reviewer asks for it. When a
 * task has a light copy of the clip (`proxySrc`), that is the one offered first.
 */
export default function MediaGate({ task, children }) {
  const t = WORKSPACE.media
  const hasProxy = task.outputs.some((output) => output.proxySrc)
  const [quality, setQuality] = useState(null)

  if (!quality) {
    return (
      <div className="media-gate">
        <p>{hasProxy ? t.ledeProxy : t.lede}</p>
        <div className="media-gate-actions">
          <button className="wf-btn wf-btn--gold" type="button" onClick={() => setQuality(hasProxy ? 'proxy' : 'full')}>
            {hasProxy ? t.loadProxy : t.load}
          </button>
          {hasProxy ? <button className="wf-btn wf-btn--ghost" type="button" onClick={() => setQuality('full')}>{t.loadFull}</button> : null}
        </div>
      </div>
    )
  }

  const outputs = task.outputs.map((output) => (quality === 'proxy' && output.proxySrc ? { ...output, src: output.proxySrc } : output))
  return (
    <>
      {hasProxy ? (
        <p className="media-gate-note">
          {quality === 'proxy' ? t.usingProxy : t.usingFull}{' '}
          <button className="link-btn" type="button" onClick={() => setQuality(quality === 'proxy' ? 'full' : 'proxy')}>
            {quality === 'proxy' ? t.switchFull : t.switchProxy}
          </button>
        </p>
      ) : null}
      {children({ ...task, outputs }, quality)}
    </>
  )
}
