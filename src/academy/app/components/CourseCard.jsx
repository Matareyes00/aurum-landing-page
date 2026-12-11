import { navigate } from '../router'
import { Button, Card, CardHeader, ProgressBar, Tag } from '../../../ui'
import { COURSE_CARD } from '../copy'

export default function CourseCard({ course, trackCode, percent = 0, completed = false, started = false }) {
  const t = COURSE_CARD
  const cta = completed ? t.review : started ? t.continue : t.start
  return (
    <Card className="learn-course">
      <CardHeader eyebrow={trackCode} title={course.title} action={completed ? <Tag tone="accent">{t.done}</Tag> : null} />
      <p className="learn-course-summary">{course.summary}</p>
      <p className="ds-meta">
        {course.modules.length} {t.modules} · ~{course.durationHours} {t.hours}
      </p>
      <ProgressBar value={percent} label={t.progress} />
      <Button variant={completed ? 'secondary' : 'primary'} onClick={() => navigate(`/curso/${course.id}`)}>
        {cta}
      </Button>
    </Card>
  )
}
