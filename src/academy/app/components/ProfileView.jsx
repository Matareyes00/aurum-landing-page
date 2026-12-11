import { useEffect, useState } from 'react'
import { updateProfile, useDb, coursesForUser, courseCompletion } from '../data'
import { Avatar, Field, Eyebrow } from './ui'
import { ProgressBar, Tag } from '../../../ui'
import { IconCheck } from '../icons'
import { PROFILE } from '../copy'

export default function ProfileView({ user }) {
  useDb()
  const t = PROFILE
  const [form, setForm] = useState({ name: user.name, craft: user.craft || '', email: user.email || '', bio: user.bio || '' })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setForm({ name: user.name, craft: user.craft || '', email: user.email || '', bio: user.bio || '' })
  }, [user.id, user.name, user.craft, user.email, user.bio])

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setSaved(false)
  }

  const save = (event) => {
    event.preventDefault()
    updateProfile(user.id, form)
    setSaved(true)
  }

  const isAdmin = user.role === 'admin'
  const courses = isAdmin ? [] : coursesForUser(user).map((course) => ({ course, ...courseCompletion(user.id, course.id) }))
  const completedCount = courses.filter((item) => item.completed).length
  const quizzesDone = courses.length > 0 && completedCount === courses.length

  return (
    <div className="view view--profile">
      <header className="view-hero profile-hero">
        <div>
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="view-title">{t.title}</h1>
          <p className="view-lede">{t.lede}</p>
        </div>
        {!isAdmin ? (
          <div className="profile-hero-stats" aria-label={t.statsAria}>
            <span><strong>{courses.length}</strong> {t.courses}</span>
            <span><strong>{completedCount}</strong> {t.completed}</span>
          </div>
        ) : null}
      </header>

      <div className="profile-grid">
        <section className="profile-card">
          <div className="profile-id">
            <Avatar name={form.name} size={72} gold={isAdmin} />
            <div>
              <h2>{form.name || t.noName}</h2>
              <p>{isAdmin ? t.adminRole : form.craft || t.noCraft}</p>
              <span className="profile-user">@{user.username}</span>
            </div>
          </div>

          <form className="profile-form" onSubmit={save}>
            <Field label={t.fieldName}>
              <input type="text" value={form.name} onChange={set('name')} required />
            </Field>
            <Field label={t.fieldCraft}>
              <input type="text" value={form.craft} onChange={set('craft')} placeholder={t.craftPlaceholder} />
            </Field>
            <Field label={t.fieldEmail}>
              <input type="email" value={form.email} onChange={set('email')} />
            </Field>
            <Field label={t.fieldBio} hint={t.bioHint}>
              <textarea rows={3} value={form.bio} onChange={set('bio')} placeholder={t.bioPlaceholder} />
            </Field>
            <div className="profile-actions">
              <button className="btn btn--gold" type="submit">{t.save}</button>
              {saved ? <span className="profile-saved"><IconCheck size={14} /> {t.saved}</span> : null}
            </div>
          </form>
        </section>

        <aside className="profile-side">
          <div className="profile-panel">
            <Eyebrow>{t.certificateTitle}</Eyebrow>
            {isAdmin ? (
              <p className="empty-note">{t.adminNoCourses}</p>
            ) : (
              <div className="learn-cert-status">
                <h3>{t.certificateLevel}</h3>
                <p>{t.certificateBody}</p>
                <ul>
                  <li>
                    <span>{t.certificateQuizzes}</span>
                    <Tag tone={quizzesDone ? 'accent' : undefined}>{quizzesDone ? t.doneLabel : t.pending}</Tag>
                  </li>
                  <li>
                    <span>{t.certificateAssessment}</span>
                    <Tag>{t.pending}</Tag>
                  </li>
                </ul>
                <a className="link-btn" href="/verify/?id=AQS1-C000-00-SMPL">{t.viewSample}</a>
              </div>
            )}
          </div>

          {!isAdmin ? (
            <div className="profile-panel">
              <Eyebrow>{t.progressTitle}</Eyebrow>
              {courses.length === 0 ? (
                <p className="empty-note">{t.noAssigned}</p>
              ) : (
                <ul className="progress-list">
                  {courses.map((item) => (
                    <li key={item.course.id}>
                      <ProgressBar value={item.percent} label={item.course.title} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
