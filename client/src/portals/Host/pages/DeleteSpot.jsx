import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText } from '../../../utils/format.js'
import Page, { Notice } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

export default function DeleteSpot() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: spot, loading, error, reload } = useApi(`/spots/${id}`)
  const [deleting, setDeleting] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this space" onRetry={reload} />
  const details = `/host/spots/${id}`

  async function handleDelete() {
    setDeleting(true)
    setProblem('')
    try {
      await axios.delete(`${API}/spots/${id}`)
      navigate('/host/spots', { replace: true })
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t delete this space.'))
      setDeleting(false)
    }
  }

  return (
    <Page title="Delete this space?" intro={spot.title} back={[details, 'Space']} width="narrow">
      <Notice tone="danger" title="This can’t be undone">
        It also removes this space’s past bookings, reviews and earnings records. To stop new bookings and keep those records, pause it instead.
      </Notice>
      <FormError>{problem}</FormError>
      <div className="flex flex-col gap-3">
        <Button fullWidth variant="danger" disabled={deleting} onClick={handleDelete}>{deleting ? 'Deleting…' : 'Delete space'}</Button>
        <Button fullWidth variant="secondary" to={details}>Keep space</Button>
      </div>
    </Page>
  )
}
