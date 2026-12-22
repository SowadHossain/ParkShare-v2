import { useParams } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import { dateTime, hostShare, range, taka } from '../../../utils/format.js'
import Page, { Details, Notice, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'

export default function TransactionDetails() {
  const { txId } = useParams()
  const { data: txn, loading, error, reload } = useApi(`/transactions/${txId}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this payment" onRetry={reload} />
  const refunded = txn.status === 'refunded'

  return (
    <Page title="Payment" back={['/host/earnings', 'Earnings']} width="narrow">
      <div className="mb-5"><StatusBadge status={txn.status} /></div>
      {refunded && <Notice title="Returned to the driver">This booking was cancelled, so it isn’t part of your earnings.</Notice>}
      <Panel>
        <Details rows={[
          ['Space', txn.spot_title],
          ['Driver', txn.driver_name],
          ['Stay', range(txn.start_time, txn.end_time), true],
          ['Paid on', dateTime(txn.created_at), true],
          txn.stripe_id && ['Payment reference', <span className="break-all">{txn.stripe_id}</span>, true],
          ['Driver paid', taka(txn.amount), true],
          ['ParkShare fee (15%)', taka(txn.amount - hostShare(txn.amount)), true],
        ]} total={['Your share', taka(refunded ? 0 : hostShare(txn.amount))]} />
      </Panel>
      <Button fullWidth variant="secondary" to={`/host/bookings/${txn.booking_id}`}>View booking</Button>
    </Page>
  )
}
