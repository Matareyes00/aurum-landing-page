import { useDb, coursesForUser, getProgress, courseCompletion } from '../data'
import { TRACKS } from '../content'
import { Tag } from '../../../ui'
import CourseCard from './CourseCard'
import { Eyebrow } from './ui'
import { COURSES_VIEW } from '../copy'

export default function CoursesView({ user }) {
  useDb()
  const t = COURSES_VIEW
  const isAdmin = user.role === 'admin'
  const available = new Set(coursesForUser(user).map((course) => course.id))

  return (
    <div className="view view--courses">
      <header className="view-hero">
        <div>
          <Eyebrow>{isAdmin ? t.eyebrowAdmin : t.eyebrowStudent}</Eyebrow>
          <h1 className="view-title">{t.title}</h1>
          <p className="view-lede">{isAdmin ? t.ledeAdmin : t.ledeStudent}</p>
        </div>
      </header>

      {available.size === 0 ? (
        <p className="empty-note">{t.empty}</p>
      ) : (
        TRACKS.map((track) => {
          const courses = track.courses.filter((course) => available.has(course.id))
          return (
            <section className="learn-track" key={track.id} aria-labelledby={`track-${track.id}`}>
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
        })
      )}
    </div>
  )
}
