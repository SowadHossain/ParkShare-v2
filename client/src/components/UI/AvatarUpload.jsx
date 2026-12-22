import { useRef, useState } from 'react'
import axios from 'axios'
import { API } from '../../context/AuthContext.jsx'
import { errorText } from '../../utils/format.js'
import Button from './Button.jsx'

export default function AvatarUpload({ user, onUploaded }) {
  const fileRef = useRef()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(user?.avatar_url || null)

  async function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setPreview(URL.createObjectURL(file))
    setUploading(true)
    setError('')
    try {
      const form = new FormData()
      form.append('avatar', file)
      const { data } = await axios.post(`${API}/upload/avatar`, form)
      onUploaded?.(data.url)
    } catch (err) {
      setPreview(user?.avatar_url || null)
      setError(errorText(err, 'Couldn’t upload the photo.'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-5">
      <div className="w-20 h-20 rounded-full overflow-hidden bg-ink text-lime text-3xl font-bold flex items-center justify-center flex-shrink-0">
        {preview ? <img src={preview} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
      </div>
      <div>
        <Button variant="secondary" onClick={() => fileRef.current.click()} disabled={uploading}>
          {uploading ? 'Uploading…' : preview ? 'Change photo' : 'Add a photo'}
        </Button>
        <p role={error ? 'alert' : undefined} className={`text-sm mt-1.5 ${error ? 'text-danger font-medium' : 'text-muted'}`}>
          {error || 'JPG, PNG or WebP, up to 5 MB'}
        </p>
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFile} />
    </div>
  )
}
