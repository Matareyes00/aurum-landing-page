import { Suspense, lazy, useEffect } from 'react'
import { useAuth } from './auth'
import { useRoute } from './router'
import Login from './components/Login'
import Shell from './components/Shell'
import HomeView from './components/HomeView'
import CoursesView from './components/CoursesView'
import CoursePlayer from './components/CoursePlayer'
import PackView from './components/PackView'
import ProfileView from './components/ProfileView'
import CodexView from './components/workflows/CodexView'
import WorkflowQueue from './components/workflows/WorkflowQueue'

// The annotation desk and the admin area load only when someone opens them,
// so a lesson stays light on a slow connection.
const AdminHub = lazy(() => import('./components/admin/AdminHub'))
const WorkflowWorkspace = lazy(() => import('./components/workflows/WorkflowWorkspace'))

export default function PortalApp() {
  const user = useAuth()
  const route = useRoute()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.name, route.id])

  if (!user) {
    return <Login />
  }

  const isAdmin = user.role === 'admin'

  let view
  switch (route.name) {
    case 'cursos':
      view = <CoursesView user={user} />
      break
    case 'curso':
      view = <CoursePlayer user={user} courseId={route.id} />
      break
    case 'pack':
      view = <PackView user={user} packId={route.id} />
      break
    case 'perfil':
      view = <ProfileView user={user} />
      break
    case 'workflows':
      view = <WorkflowQueue user={user} />
      break
    case 'workflow':
      view = <WorkflowWorkspace user={user} taskId={route.id} />
      break
    case 'codex':
      view = <CodexView />
      break
    case 'admin':
      view = isAdmin ? <AdminHub route={route} /> : <HomeView user={user} />
      break
    case 'home':
    default:
      view = <HomeView user={user} />
  }

  return (
    <Shell user={user}>
      <div className="portal-route" key={`${route.name}:${route.id || ''}`}><Suspense fallback={null}>{view}</Suspense></div>
    </Shell>
  )
}
