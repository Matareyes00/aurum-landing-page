import { navigate } from '../router'
import { useDb, getPackProgress, setPackProgress, recordPackQuizAttempt, packGates, packsForUser } from '../data'
import { packById, packDelta } from '../content'
import { Button, Card, Tag } from '../../../ui'
import { IconArrowLeft, IconCheck, IconLock } from '../icons'
import Quiz from './Quiz'
import { PACK } from '../copy'

function Gate({ open, done, title, body, action }) {
  return (
    <li className={`pack-gate ${open ? 'is-open' : 'is-locked'}`}>
      <span className="pack-gate-mark" aria-hidden="true">{done ? <IconCheck size={14} /> : open ? null : <IconLock size={14} />}</span>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
      {action}
    </li>
  )
}

export default function PackView({ user, packId }) {
  useDb()
  const t = PACK
  const pack = packById(packId)

  if (!pack || !packsForUser(user).some((item) => item.id === packId)) {
    return (
      <div className="view view--player-empty">
        <span className="lock-badge"><IconLock size={22} /></span>
        <h1 className="view-title">{t.notInvited}</h1>
        <p className="view-lede">{t.notInvitedBody}</p>
        <Button variant="secondary" onClick={() => navigate('/cursos')}>{t.back}</Button>
      </div>
    )
  }

  const progress = getPackProgress(user.id, pack.id)
  const gates = packGates(user.id, pack.id)
  const delta = packDelta(pack)
  const unchanged = pack.rules.filter((rule) => rule.vsBase === 'same')

  return (
    <div className="view pack-view">
      <button className="link-btn" type="button" onClick={() => navigate('/cursos')}>
        <IconArrowLeft size={15} /> {t.back}
      </button>
      <header className="pack-head">
        <p className="ds-eyebrow">{t.eyebrow} · {pack.domain}</p>
        <h1 className="learn-title">{pack.title}</h1>
        <p className="view-lede">{pack.summary}</p>
        <div className="pack-meta">
          <Tag>{t.guideline} v{pack.guidelineVersion}</Tag>
          <Tag>{t.base}: {pack.baseGuideline}</Tag>
          <Tag tone={pack.status === 'live' ? 'accent' : 'neutral'}>{t.status[pack.status] || pack.status}</Tag>
        </div>
      </header>

      <section aria-labelledby="pack-delta">
        <h2 id="pack-delta" className="pack-h2">{t.deltaTitle}</h2>
        <p className="learn-quiz-lede">{t.deltaLede.replace('{n}', delta.length)}</p>
        <div className="pack-delta-wrap">
          <table className="pack-delta">
            <thead>
              <tr>
                <th scope="col">{t.colRule}</th>
                <th scope="col">{t.colBase}</th>
                <th scope="col">{t.colNow}</th>
                <th scope="col">{t.colError}</th>
              </tr>
            </thead>
            <tbody>
              {delta.map((rule) => (
                <tr key={rule.id}>
                  <th scope="row">
                    <span className="pack-rule-id">{rule.id}</span>
                    <Tag tone={rule.vsBase === 'removed' ? 'neutral' : 'accent'}>{t.vsBase[rule.vsBase]}</Tag>
                  </th>
                  <td>{rule.baseStatement || t.noBase}</td>
                  <td>{rule.vsBase === 'removed' ? t.removedNow : rule.statement}</td>
                  <td>{rule.taxonomyCode ? `${rule.taxonomyCode} · ${t.severity[rule.severity] || ''}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {unchanged.length ? (
          <details className="pack-same">
            <summary>{t.sameTitle.replace('{n}', unchanged.length)}</summary>
            <ul>{unchanged.map((rule) => <li key={rule.id}><span className="pack-rule-id">{rule.id}</span> {rule.statement}</li>)}</ul>
          </details>
        ) : null}
      </section>

      <section aria-labelledby="pack-cards">
        <h2 id="pack-cards" className="pack-h2">{t.cardsTitle}</h2>
        <div className="pack-cards">
          {pack.cards.map((card) => (
            // Card HTML is rendered at build time from our own markdown files.
            <Card key={card.ruleId} className="pack-card"><div className="learn-prose" dangerouslySetInnerHTML={{ __html: card.html }} /></Card>
          ))}
        </div>
      </section>

      {pack.quiz ? (
        <Quiz
          id={pack.id}
          quiz={pack.quiz}
          record={progress.quiz}
          draft={progress.draft}
          onDraft={(draft) => setPackProgress(user.id, pack.id, { draft })}
          onAttempt={(scored) => recordPackQuizAttempt(user.id, pack.id, scored)}
        />
      ) : null}
      {progress.quiz?.firstMissedRules?.length ? (
        <p className="ds-meta">{t.firstMissed}: {progress.quiz.firstMissedRules.join(', ')}</p>
      ) : null}

      <section aria-labelledby="pack-path">
        <h2 id="pack-path" className="pack-h2">{t.pathTitle}</h2>
        <ol className="pack-gates">
          <Gate open done={gates.quizPassed} title={t.gateQuiz} body={t.gateQuizBody} />
          <Gate
            open={gates.practice}
            title={t.gatePractice}
            body={gates.practice ? t.gatePracticeOpen : t.gatePracticeLocked}
            action={<Button variant="secondary" disabled={!gates.practice} onClick={() => navigate('/workflows')}>{t.openPractice}</Button>}
          />
          <Gate open={gates.practice} done={progress.calibrationDone} title={t.gateCalibration} body={t.gateCalibrationBody} />
          <Gate
            open={gates.qualification}
            title={t.gateQualification}
            body={(gates.qualification ? t.gateQualificationOpen : t.gateQualificationLocked)
              .replace('{items}', pack.qualification.items ?? '—')
              .replace('{min}', pack.qualification.timeBoxMin ?? '—')}
          />
        </ol>
      </section>
    </div>
  )
}
