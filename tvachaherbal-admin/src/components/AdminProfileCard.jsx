export default function AdminProfileCard() {
  const admin = (() => {
    try {
      const s = sessionStorage.getItem('auth_user')
      return s ? JSON.parse(s) : null
    } catch {
      return null
    }
  })()

  const name = admin?.firstName && admin?.lastName
    ? `${admin.firstName} ${admin.lastName}`
    : admin?.email?.split('@')[0] || 'Admin'
  const email = admin?.email || 'admin@example.com'
  const role = 'Administrator'
  const lastLogin = admin?.lastLoginAt
    ? new Date(admin.lastLoginAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '—'

  return (
    <div className="w-full p-4 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left sm:gap-4">
        <div className="relative flex-shrink-0 mb-3 sm:mb-0">
          <div
            className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-semibold text-lg"
            aria-hidden
          >
            {name.charAt(0).toUpperCase()}
          </div>
          <span
            className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-primary border-2 border-white"
            title="Active"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-semibold text-gray-900 truncate">{name}</p>
          <p className="text-xs text-gray-500">{role}</p>
          <p className="text-sm text-gray-600 truncate">{email}</p>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-medium mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Active
          </div>
          <p className="text-xs text-gray-400 mt-1.5">Last login: {lastLogin}</p>
        </div>
      </div>
    </div>
  )
}
