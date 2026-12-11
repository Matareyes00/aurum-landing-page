import { useEffect, useRef, useState } from 'react'
import { navigate } from '../router'
import { useDb, courseById, getAssignments, getProgress, setProgress, resetProgress, recordQuizAttempt, courseCompletion } from '../data'
import { scoreQuiz, trackById } from '../content'
import { Button, Card, Modal, ProgressBar, Tag } from '../../../ui'
import { IconCheck, IconLock, IconArrowLeft } from '../icons'
import { PLAYER } from '../copy'

const percent = (value) => Math.round(value * 100)

function Question({ question, index, chosen, result, onToggle }) {
  const t = PLAYER
  const multi = question.type === 'multi'
  const checked = Boolean(result)
  return (
    <fieldset className={`learn-question ${checked ? (result.correct ? 'is-correct' : 'is-wrong') : ''}`}>
      <legend>
        <span className="learn-question-n">{index + 1}</span>
        {question.prompt}
      </legend>
      {multi ? <p className="learn-question-hint">{t.multiHint}</p> : null}
      <div className="learn-options">
        {Object.entries(question.options).map(([key, label]) => (
          <label key={key} className={`learn-option ${chosen.includes(key) ? 'is-chosen' : ''}`}>
            <input
              type={multi ? 'checkbox' : 'radio'}
              name={question.id}
              checked={chosen.includes(key)}
              disabled={checked}
              onChange={() => onToggle(question, key)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {checked ? (
        <p className="learn-question-feedback" role="status">
          <strong>{result.correct ? t.correct : t.incorrect}.</strong> {question.explanation}
        </p>
      ) : null}
    </fieldset>
  )
}

function Quiz({ module, record, onAttempt }) {
  const t = PLAYER
  const [answers, setAnswers] = useState({})
  const [outcome, setOutcome] = useState(null)
  const quiz = module.quiz

  useEffect(() => {
    setAnswers({})
    setOutcome(null)
  }, [module.id])

  const toggle = (question, key) => {
    setAnswers((current) => {
      const previous = current[question.id] || []
      const next = question.type === 'multi'
        ? previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]
        : [key]
      return { ...current, [question.id]: next }
    })
  }

  const allAnswered = quiz.questions.every((question) => (answers[question.id] || []).length > 0)

  const check = () => {
    const scored = scoreQuiz(quiz, answers)
    setOutcome(scored)
    onAttempt(scored)
  }

  const retry = () => {
    setAnswers({})
    setOutcome(null)
  }

  return (
    <section className="learn-quiz" aria-labelledby={`quiz-${module.id}`}>
      <header className="learn-quiz-head">
        <h2 id={`quiz-${module.id}`}>{t.quizTitle}</h2>
        {record?.passed ? <Tag tone="accent">{t.passed}</Tag> : null}
      </header>
      <p className="learn-quiz-lede">{t.quizLede.replace('{mark}', percent(quiz.passMark))}</p>

      {quiz.questions.map((question, index) => (
        <Question
          key={question.id}
          question={question}
          index={index}
          chosen={answers[question.id] || []}
          result={outcome?.results.find((item) => item.id === question.id)}
          onToggle={toggle}
        />
      ))}

      <div className="learn-quiz-actions">
        {outcome ? (
          <>
            <p className={`learn-quiz-result ${outcome.passed ? 'is-passed' : 'is-failed'}`} role="status">
              <strong>{outcome.passed ? t.passed : t.failed}</strong> · {t.score.replace('{score}', percent(outcome.score))}
            </p>
            <Button variant="secondary" onClick={retry}>{t.retry}</Button>
          </>
        ) : (
          <>
            <Button onClick={check} disabled={!allAnswered}>{t.check}</Button>
            {!allAnswered ? <span className="ds-meta">{t.answerAll}</span> : null}
          </>
        )}
        {record ? <span className="ds-meta">{t.firstScore.replace('{score}', percent(record.firstScore))}</span> : null}
      </div>
    </section>
  )
}

function Practice({ practice }) {
  const t = PLAYER
  return (
    <Card className="learn-practice">
      <header className="learn-quiz-head">
        <h2>{t.practiceTitle}</h2>
        <Tag>{practice.task_type.replace(/_/g, ' ')}</Tag>
      </header>
      <p className="learn-quiz-lede">{t.practiceLede}</p>
      <dl className="learn-practice-list">
        <div><dt>{t.practiceInstructions}</dt><dd>{practice.instructions}</dd></div>
        <div><dt>{t.practiceDeliverable}</dt><dd>{practice.deliverable}</dd></div>
        <div><dt>{t.practiceCriteria}</dt><dd>{practice.pass_criteria}</dd></div>
        <div>
          <dt>{t.practiceClips}</dt>
          <dd className="learn-practice-clips">
            {practice.clips.map((item) => <Tag key={item.clip}>{item.clip} · {item.version}</Tag>)}
            <span className="ds-meta">{t.practiceTime}: {practice.time_budget_min} {t.minutes}</span>
          </dd>
        </div>
      </dl>
      <p className="learn-practice-note">{t.practicePending}</p>
      <Button variant="secondary" onClick={() => navigate('/workflows')}>{t.openPractice}</Button>
    </Card>
  )
}

export default function CoursePlayer({ user, courseId }) {
  const t = PLAYER
  useDb()
  const course = courseById(courseId)
  const [doneOpen, setDoneOpen] = useState(false)
  const readerRef = useRef(null)

  const progress = getProgress(user.id, courseId)
  const completion = courseCompletion(user.id, courseId)
  const lastIndex = course ? course.modules.length - 1 : 0
  const currentIndex = Math.min(progress.currentIndex, completion.unlockedIndex, lastIndex)

  useEffect(() => {
    if (course && !progress.startedAt) setProgress(user.id, courseId, { startedAt: Date.now() })
  }, [course, courseId, progress.startedAt, user.id])

  useEffect(() => {
    readerRef.current?.scrollTo({ top: 0 })
    window.scrollTo(0, 0)
  }, [currentIndex])

  if (!course) {
    return (
      <div className="view view--player-empty">
        <h1 className="view-title">{t.notFound}</h1>
        <Button variant="secondary" onClick={() => navigate('/cursos')}>{t.backToCourses}</Button>
      </div>
    )
  }

  if (user.role !== 'admin' && !getAssignments(user.id).includes(courseId)) {
    return (
      <div className="view view--player-empty">
        <span className="lock-badge"><IconLock size={22} /></span>
        <h1 className="view-title">{t.notInProgram}</h1>
        <p className="view-lede">{t.askAssign}</p>
        <Button variant="secondary" onClick={() => navigate('/cursos')}>{t.backToCourses}</Button>
      </div>
    )
  }

  const track = trackById(course.trackId)
  const module = course.modules[currentIndex]
  const record = progress.quiz[module.id]
  const moduleDone = Boolean(record?.passed)
  const isLast = currentIndex === lastIndex

  const goTo = (index) => {
    if (index < 0 || index > Math.min(completion.unlockedIndex, lastIndex)) return
    setProgress(user.id, courseId, { currentIndex: index })
  }

  const goNext = () => {
    if (!moduleDone) return
    if (isLast) setDoneOpen(true)
    else setProgress(user.id, courseId, { currentIndex: currentIndex + 1 })
  }

  return (
    <div className="learn-player">
      <aside className="learn-map">
        <button className="link-btn" type="button" onClick={() => navigate('/cursos')}>
          <IconArrowLeft size={15} /> {t.courses}
        </button>
        <div className="learn-map-head">
          <span className="learn-track-code">{track.code}</span>
          <h2>{course.title}</h2>
        </div>
        <ProgressBar value={completion.percent} label={`${completion.done}/${completion.total} ${t.complete}`} />
        <nav className="learn-modnav" aria-label={course.title}>
          {course.modules.map((item, index) => {
            const locked = index > completion.unlockedIndex
            const done = completion.doneIds.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                className={`learn-modnav-item ${index === currentIndex ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                aria-current={index === currentIndex ? 'step' : undefined}
                disabled={locked}
                onClick={() => goTo(index)}
              >
                <span className="learn-modnav-status">
                  {locked ? <IconLock size={13} /> : done ? <IconCheck size={13} /> : String(index + 1).padStart(2, '0')}
                </span>
                <span>{item.title}</span>
              </button>
            )
          })}
        </nav>
        <button className="link-btn" type="button" onClick={() => resetProgress(user.id, courseId)}>{t.reset}</button>
      </aside>

      <section className="learn-reader" ref={readerRef}>
        <article className="learn-article">
          <p className="ds-eyebrow">
            {t.moduleOf.replace('{n}', currentIndex + 1).replace('{total}', course.modules.length)} · {module.durationMin} {t.minutes}
          </p>
          <h1 className="learn-title">{module.title}</h1>
          {module.objectives.length ? (
            <div className="learn-objectives">
              <h2>{t.objectives}</h2>
              <ul>{module.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
            </div>
          ) : null}

          {/* Lesson HTML is rendered from our own markdown files in src/academy/content. */}
          <div className="learn-prose" dangerouslySetInnerHTML={{ __html: module.lessonHtml }} />

          <Quiz
            module={module}
            record={record}
            onAttempt={(scored) => recordQuizAttempt(user.id, courseId, module.id, scored)}
          />
          {module.practice ? <Practice practice={module.practice} /> : null}
        </article>

        <footer className="learn-footer">
          <Button variant="ghost" disabled={currentIndex === 0} onClick={() => goTo(currentIndex - 1)}>{t.previous}</Button>
          <span className="ds-meta">{moduleDone ? t.progressSaved : t.passToContinue}</span>
          <Button disabled={!moduleDone} onClick={goNext}>{isLast ? t.finish : t.next}</Button>
        </footer>
      </section>

      <Modal
        open={doneOpen}
        onClose={() => setDoneOpen(false)}
        title={t.doneTitle}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDoneOpen(false)}>{t.review}</Button>
            <Button onClick={() => navigate('/cursos')}>{t.backToCourses}</Button>
          </>
        }
      >
        <p>{t.doneBody.replace('{course}', course.title)}</p>
      </Modal>
    </div>
  )
}
