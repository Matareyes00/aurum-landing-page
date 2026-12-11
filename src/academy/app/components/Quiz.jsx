import { useEffect, useState } from 'react'
import { scoreQuiz } from '../content'
import { Button, Tag } from '../../../ui'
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
          {question.rule ? <span className="ds-meta"> {question.rule}</span> : null}
        </p>
      ) : null}
    </fieldset>
  )
}

/**
 * Quiz of a module or of a pack. Answers are saved as a draft on every change
 * (`onDraft`), so nothing is lost if the connection or the tab goes away.
 * Questions tied to a `rule` produce a list of rules to review.
 */
export default function Quiz({ id, quiz, record, draft, onDraft, onAttempt }) {
  const t = PLAYER
  const [answers, setAnswers] = useState(draft || {})
  const [outcome, setOutcome] = useState(null)

  useEffect(() => {
    setAnswers(draft || {})
    setOutcome(null)
    // Only when the quiz changes: the draft is this component's own echo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const toggle = (question, key) => {
    const previous = answers[question.id] || []
    const chosen = question.type === 'multi'
      ? previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]
      : [key]
    const next = { ...answers, [question.id]: chosen }
    setAnswers(next)
    onDraft?.(next)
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
    onDraft?.({})
  }

  return (
    <section className="learn-quiz" aria-labelledby={`quiz-${id}`}>
      <header className="learn-quiz-head">
        <h2 id={`quiz-${id}`}>{t.quizTitle}</h2>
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
      {outcome?.missedRules.length ? (
        <p className="learn-quiz-rules" role="status">{t.rulesToReview}: {outcome.missedRules.join(', ')}</p>
      ) : null}
    </section>
  )
}
