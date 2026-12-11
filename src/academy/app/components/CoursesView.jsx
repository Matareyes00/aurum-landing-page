import { navigate } from '../router'
import { useDb, coursesForUser, getProgress, courseCompletion, packsForUser, packGates } from '../data'
import { TRACKS, packDelta } from '../content'
import { Button, Card, CardHeader, Tag } from '../../../ui'
import CourseCard from './CourseCard'
import { Eyebrow } from './ui'
import { COURSES_VIEW } from '../copy'

function Track({ track, available, user, t }) {
  const courses = track.courses.filter((course) => available.has(course.id))
  return (
    <section className="learn-track" aria-labelledby={`track-${track.id}`}>
      <header className="learn-track-head">
        <span className="learn-track-code">{track.code}</span>
        <div>
          <h2 id={`track-${track.id}`}>{track.title}</h2>
          <p>{track.summary}</p>
        </div>
        {track.certificate ? <Tag tone="accent">{t.certificateTrack}</Tag> : null}
      </header>
      {courses.length === 0 ? (
        <p className="empty-note">{t.notAssigned}</p>
      ) : (
        <div className="learn-course-grid">
          {courses.map((course) => {
            const completion = courseCompletion(user.id, course.id)
            return (
              <CourseCard
                key={course.id}
                course={course}
                trackCode={track.code}
                percent={completion.percent}
                completed={completion.completed}
                started={Boolean(getProgress(user.id, course.id).startedAt)}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}

function PackCard({ pack, user, t }) {
  const gates = packGates(user.id, pack.id)
  return (
    <Card className="learn-course">
      <CardHeader eyebrow={pack.domain} title={pack.title} action={gates.quizPassed ? <Tag tone="accent">{t.packQuizPassed}</Tag> : null} />
      <p className="learn-course-summary">{pack.summary}</p>
      <p className="ds-meta">{t.packMeta.replace('{n}', packDelta(pack).length).replace('{v}', pack.guidelineVersion)}</p>
      <Button variant={gates.quizPassed ? 'secondary' : 'primary'} onClick={() => navigate(`/pack/${pack.id}`)}>{t.openPack}</Button>
    </Card>
  )
}

export default function CoursesView({ user }) {
  useDb()
  const t = COURSES_VIEW
  const isAdmin = user.role === 'admin'
  const available = new Set(coursesForUser(user).map((course) => course.id))
  const packs = packsForUser(user)
  const layer = (name) => TRACKS.filter((track) => track.layer === name)

  return (
    <div className="view view--courses">
      <header className="view-hero">
        <div>
          <Eyebrow>{isAdmin ? t.eyebrowAdmin : t.eyebrowStudent}</Eyebrow>
          <h1 className="view-title">{t.title}</h1>
          <p className="view-lede">{isAdmin ? t.ledeAdmin : t.ledeStudent}</p>
        </div>
      </header>

      {available.size === 0 && packs.length === 0 ? <p className="empty-note">{t.empty}</p> : null}

      {['common', 'domain'].map((name) => (layer(name).length ? (
        <div className="learn-layer" key={name}>
          <p className="ds-eyebrow">{t.layers[name]}</p>
          {layer(name).map((track) => <Track key={track.id} track={track} available={available} user={user} t={t} />)}
        </div>
      ) : null))}

      {packs.length ? (
        <div className="learn-layer">
          <p className="ds-eyebrow">{t.layers.project}</p>
          <p className="learn-layer-note">{t.projectNote}</p>
          <div className="learn-course-grid">
            {packs.map((pack) => <PackCard key={pack.id} pack={pack} user={user} t={t} />)}
          </div>
        </div>
      ) : null}
    </div>
  )
}
