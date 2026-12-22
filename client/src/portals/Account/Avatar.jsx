export default function Avatar({ user, className = 'w-16 h-16 text-2xl' }) {
  return (
    <div className={`rounded-full overflow-hidden bg-ink text-lime font-bold flex items-center justify-center flex-shrink-0 ${className}`}>
      {user.avatar_url
        ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
        : user.name?.charAt(0)?.toUpperCase()}
    </div>
  )
}
