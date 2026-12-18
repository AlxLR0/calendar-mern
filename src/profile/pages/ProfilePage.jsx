import { Navbar } from '../../calendar/components/Navbar'
import { useAuth } from '../../auth/useAuth'
import { ProfileHeader } from '../components/ProfileHeader'
import { ProfileInformation } from '../components/ProfileInformation'

export const ProfilePage = () => {
  const { session } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/60">
      <Navbar />
      <main className="min-h-[calc(100svh-5rem)] px-3 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-7">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 sm:mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-indigo-600 sm:text-3xl">Mi perfil</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta los datos de tu cuenta.</p>
          </div>

          <div className="space-y-5">
            <ProfileHeader name={session.name} />
            <ProfileInformation name={session.name} uid={session.uid} />
          </div>
        </div>
      </main>
    </div>
  )
}
