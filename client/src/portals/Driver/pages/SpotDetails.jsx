import { useParams } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { openHours, rate, sizeLabel, tooLarge } from '../../../utils/format.js'
import Page, { Details, Notice, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import ReviewList from '../../../components/UI/ReviewList.jsx'

export default function DriverSpotDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: spot, loading, error, reload } = useApi(`/spots/${id}`)
  const { data: reviews } = useApi(`/reviews/spot/${id}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this space" onRetry={reload} />

  const rating = parseFloat(spot.avg_rating || 0)
  const photos = spot.images || []

  return (
    <Page title={spot.title} intro={spot.address} back={['/driver/search', 'Search']} width="wide">
      <div className="grid md:grid-cols-[1fr_320px] gap-6 md:gap-8 items-start">
        <div className="min-w-0 order-2 md:order-1">
          {photos.length > 0 ? (
            <div className="mb-6 flex gap-2 overflow-x-auto snap-x rounded-panel" tabIndex={0} role="group" aria-label="Photos">
              {photos.map((src, i) => (
                <img key={src} src={src} alt={`${spot.title}, photo ${i + 1} of ${photos.length}`}
                  className={`h-64 md:h-80 object-cover rounded-panel snap-start flex-shrink-0 bg-paper2 ${photos.length > 1 ? 'w-[88%]' : 'w-full'}`} />
              ))}
            </div>
          ) : (
            <div className="mb-6 h-40 rounded-panel bg-paper2 flex flex-col items-center justify-center gap-2 text-sm text-muted">
              <img src="/logo-mark.svg" alt="" className="w-10 opacity-30" />
              No photos yet
            </div>
          )}

          <Panel>
            <Details rows={[
              ['Fits up to', sizeLabel(spot.vehicle_size)],
              ['Open', openHours(spot), true],
              ['Host', spot.host_name],
              ['Rating', rating ? `★ ${rating.toFixed(1)}` : 'No reviews yet'],
            ]} />
          </Panel>
          {spot.description && <Panel title="About this space"><p className="leading-relaxed whitespace-pre-line">{spot.description}</p></Panel>}
          {spot.rules && <Panel title="House rules"><p className="leading-relaxed whitespace-pre-line">{spot.rules}</p></Panel>}
          {reviews && <Panel title="Reviews"><ReviewList reviews={reviews} /></Panel>}
        </div>

        <div className="order-1 md:order-2 md:sticky md:top-24 bg-white border border-ink/20 rounded-panel p-5">
          <div className="font-mono text-3xl font-bold mb-4">{rate(spot.hourly_price)}</div>
          {!spot.is_active ? <Notice title="Paused by the host">This space isn’t taking bookings right now.</Notice>
            : tooLarge(user, spot) ? (
              <Notice tone="danger" title={`Your ${sizeLabel(user.vehicle_size)} won’t fit`}>
                This space fits up to: {sizeLabel(spot.vehicle_size)}.
              </Notice>
            ) : (
              <>
                <Button fullWidth to={`/driver/spots/${spot.id}/book`}>Choose a time</Button>
                <p className="mt-3 text-sm text-muted">You pay after the host approves.</p>
              </>
            )}
        </div>
      </div>
    </Page>
  )
}
