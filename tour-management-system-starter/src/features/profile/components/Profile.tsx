import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { AlertTriangle, Camera, Check, KeyRound, ShieldCheck, Trash2, UserRound, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageHeading from '../../../components/common/PageHeading'
import { useAuth } from '../../../context/AuthContext'

interface ProfileForm {
  name: string
  email: string
  phone: string
}

interface AuthUser {
  name?: string
  email?: string
  phone?: string
  role?: string
  [key: string]: unknown
}

const defaultProfile: ProfileForm = {
  name: 'User',
  email: '',
  phone: '',
}

export default function Profile() {
  const { user, updateUser, logout } = useAuth() as {
    user: AuthUser | null
    updateUser: (updates: Partial<ProfileForm>) => void
    logout: () => void
  }
  const navigate = useNavigate()
  const [profile, setProfile] = useState<ProfileForm>(defaultProfile)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [profileMessage, setProfileMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [deleteConfirmation, setDeleteConfirmation] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })

  useEffect(() => {
    if (!user) return

    const currentProfile = {
      name: user.name || defaultProfile.name,
      email: user.email || defaultProfile.email,
      phone: user.phone || defaultProfile.phone,
    }
    setProfile(currentProfile)
  }, [user])

  const updateProfileField = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setProfile((current) => ({ ...current, [name]: value }))
    setProfileMessage('')
  }

  const handleProfileImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setProfileMessage('Choose an image file to use as your profile photo.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileMessage('Profile images must be 2 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result)
    })
    reader.readAsDataURL(file)
  }

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const updatedProfile = {
      name: profile.name.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
    }

    if (!updatedProfile.name || !updatedProfile.email || !updatedProfile.phone) {
      setProfileMessage('Name, email, and phone number are required.')
      return
    }

    updateUser(updatedProfile)
    setProfile(updatedProfile)
    setProfileMessage('Profile information saved for this demo session.')
  }

  const changePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (password.next.length < 8) {
      setPasswordMessage('Your new password must be at least 8 characters.')
      return
    }
    if (password.next !== password.confirm) {
      setPasswordMessage('The new password and confirmation do not match.')
      return
    }

    setPassword({ current: '', next: '', confirm: '' })
    setPasswordMessage('Password fields validated. Connect the authentication API to securely save a new password.')
  }

  const confirmDeleteAccount = () => {
    if (deleteConfirmation.trim().toLowerCase() !== 'delete') {
      setDeleteError('Type DELETE to confirm ending this demo session.')
      return
    }

    logout()
    navigate('/login', {
      replace: true,
      state: { message: 'Your local demo session has ended. Account deletion requires a backend API.' },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="My profile"
        description="Update your profile and account security."
      />

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <UserRound size={18} className="text-teal-700" aria-hidden="true" />
          <h2 className="font-semibold text-slate-900">Personal information</h2>
        </div>

        <form className="space-y-5" onSubmit={saveProfile}>
          <div className="flex flex-wrap items-center gap-4">
            <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-teal-50 text-xl font-bold text-teal-700">
              {avatarUrl
                ? <img className="h-full w-full object-cover" src={avatarUrl} alt="Profile" />
                : profile.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
            </span>
            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Camera size={16} aria-hidden="true" />
                Upload profile photo
                <input className="sr-only" type="file" accept="image/*" onChange={handleProfileImage} />
              </label>
              <p className="mt-1.5 text-xs text-slate-500">Image files up to 2 MB. Preview is local to this session.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Full name
              <input className="input" name="name" required value={profile.name} onChange={updateProfileField} />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Email address
              <input className="input" name="email" type="email" required value={profile.email} onChange={updateProfileField} />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Mobile number
              <input className="input" name="phone" type="tel" required value={profile.phone} onChange={updateProfileField} />
            </label>
            <div className="grid gap-1.5 text-sm font-medium text-slate-700">
              Account role
              <div className="input flex items-center bg-slate-50 text-slate-500">
                {user?.role?.replace('_', ' ') || 'USER'}
              </div>
            </div>
          </div>

          {profileMessage && (
            <p className={`text-sm ${profileMessage.startsWith('Profile') ? 'text-emerald-700' : 'text-rose-700'}`} role="status">
              {profileMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">Profile changes are saved in the current demo session only.</p>
            <button className="btn-primary bg-teal-600 hover:bg-teal-700" type="submit">
              Save profile <Check size={16} className="ml-2" aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-2 flex items-center gap-2">
          <KeyRound size={18} className="text-teal-700" aria-hidden="true" />
          <h2 className="font-semibold text-slate-900">Change password</h2>
        </div>
        <p className="mb-5 text-xs text-slate-500">
          Password updates need a secure authentication endpoint and are not stored by this demo page.
        </p>

        <form className="space-y-4" onSubmit={changePassword}>
          <label className="grid max-w-xl gap-1.5 text-sm font-medium text-slate-700">
            Current password
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              required
              value={password.current}
              onChange={(event) => {
                setPassword((current) => ({ ...current, current: event.target.value }))
                setPasswordMessage('')
              }}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              New password
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password.next}
                onChange={(event) => {
                  setPassword((current) => ({ ...current, next: event.target.value }))
                  setPasswordMessage('')
                }}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Confirm new password
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password.confirm}
                onChange={(event) => {
                  setPassword((current) => ({ ...current, confirm: event.target.value }))
                  setPasswordMessage('')
                }}
              />
            </label>
          </div>
          {passwordMessage && <p className="text-sm text-slate-600" role="status">{passwordMessage}</p>}
          <button className="btn-secondary" type="submit">Validate password change</button>
        </form>
      </section>

      <section className="rounded-xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-600">
              <ShieldCheck size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">Delete account</h2>
              <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
                Account deletion is permanent and requires backend support. For this demo, confirmation only ends your local session.
              </p>
            </div>
          </div>
          <button
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
            onClick={() => {
              setDeleteConfirmation('')
              setDeleteError('')
              setShowDeleteDialog(true)
            }}
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete account
          </button>
        </div>
      </section>

      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <section
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            aria-describedby="delete-account-description"
          >
            <div className="flex gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
                <AlertTriangle size={20} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-semibold text-slate-900" id="delete-account-title">Delete your account?</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600" id="delete-account-description">
                  This demo cannot delete a database account. Confirming will clear your local login and return you to the login page.
                </p>
              </div>
            </div>
            <label className="mt-5 grid gap-1.5 text-sm font-medium text-slate-700">
              Type DELETE to confirm
              <input
                className="input"
                autoComplete="off"
                value={deleteConfirmation}
                onChange={(event) => {
                  setDeleteConfirmation(event.target.value)
                  setDeleteError('')
                }}
              />
            </label>
            {deleteError && <p className="mt-2 text-sm text-rose-700" role="alert">{deleteError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => setShowDeleteDialog(false)}
              >
                <X size={15} aria-hidden="true" />
                Cancel
              </button>
              <button
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                onClick={confirmDeleteAccount}
              >
                Confirm delete
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
