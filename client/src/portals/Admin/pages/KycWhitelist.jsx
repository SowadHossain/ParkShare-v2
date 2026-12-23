import { useState } from 'react'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText } from '../../../utils/format.js'
import DeleteDialog from '../components/DeleteDialog.jsx'
import List, { deleteButton, Row } from '../components/List.jsx'
import Page, { Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import Tabs from '../../../components/UI/Tabs.jsx'
import Field, { FormError, Select } from '../../../components/UI/Field.jsx'

const EMPTY = { type: 'nid', value: '', note: '', linkedNid: '' }
const TYPES = [['nid', 'National ID'], ['license_plate', 'Licence plate']]
const typeLabel = type => TYPES.find(([id]) => id === type)?.[1]

export default function KycWhitelist() {
  const { data: entries, setData, loading, error, reload } = useApi('/admin/kyc')
  const [form, setForm] = useState(EMPTY)
  const [adding, setAdding] = useState(false)
  const [problem, setProblem] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [target, setTarget] = useState(null)
  const field = name => ({ value: form[name], onChange: e => setForm(f => ({ ...f, [name]: e.target.value })) })

  const list = entries || []
  const ids = list.filter(e => e.type === 'nid')
  const term = search.trim().toLowerCase()
  const shown = list.filter(e =>
    (filter === 'all' || e.type === filter) && [e.value, e.note, e.linked_nid].some(v => (v || '').toLowerCase().includes(term)))

  async function handleAdd(e) {
    e.preventDefault()
    setAdding(true)
    setProblem('')
    try {
      await axios.post(`${API}/admin/kyc`, {
        type: form.type, value: form.value, note: form.note,
        linkedNid: form.type === 'license_plate' ? form.linkedNid : undefined,
      })
      setForm({ ...EMPTY, type: form.type })
      reload()
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t add this entry.'))
    } finally {
      setAdding(false)
    }
  }

  return (
    <Page title="Verified ID list" intro="IDs and plates you’ve already checked. ID requests show when someone’s details are on this list.">
      <Panel title="Add an entry">
        <FormError>{problem}</FormError>
        <form onSubmit={handleAdd} className="grid sm:grid-cols-2 gap-4">
          <Select label="Type" options={TYPES} {...field('type')} />
          <Field label={form.type === 'nid' ? 'National ID number' : 'Licence plate'} required maxLength={100} className="font-mono" {...field('value')} />
          {form.type === 'license_plate' && (
            <Select label="Owner’s national ID" required options={[['', ids.length ? 'Choose' : 'Add a national ID first'], ...ids.map(n => [n.value, n.note ? `${n.value}, ${n.note}` : n.value])]} {...field('linkedNid')} />
          )}
          <Field label="Note (optional)" {...field('note')} />
          <div className="sm:col-span-2"><Button type="submit" disabled={adding}>{adding ? 'Adding…' : 'Add to list'}</Button></div>
        </form>
      </Panel>

      {loading ? <Loader />
        : error ? <LoadError status={error} what="the list" onRetry={reload} />
        : (
          <>
            <div className="mb-5 flex flex-col gap-4">
              <Field label="Search the list" type="search" value={search} onChange={e => setSearch(e.target.value)} />
              <Tabs active={filter} onChange={setFilter} tabs={[
                { id: 'all', label: 'All', count: list.length },
                { id: 'nid', label: 'National IDs', count: ids.length },
                { id: 'license_plate', label: 'Plates', count: list.length - ids.length },
              ]} />
            </div>
            {shown.length === 0 ? <EmptyState title={list.length ? 'No entries match' : 'The list is empty'} />
              : (
                <List>
                  {shown.map(entry => (
                    <Row key={entry.id} actions={(
                      <button type="button" onClick={() => setTarget(entry)} aria-label={`Remove ${entry.value}`} className={deleteButton}>Remove</button>
                    )}>
                      <div className="font-mono font-bold break-all">{entry.value}</div>
                      <div className="text-sm text-muted">
                        {typeLabel(entry.type)}
                        {entry.type === 'license_plate' && (entry.linked_nid ? `, owner ${entry.linked_nid}` : ', no owner linked')}
                      </div>
                      {entry.note && <div className="text-sm">{entry.note}</div>}
                    </Row>
                  ))}
                </List>
              )}
          </>
        )}
      {target && (
        <DeleteDialog path={`/admin/kyc/${target.id}`} title={`Remove ${target.value}?`} message="Accounts that are already approved aren’t affected."
          onClose={() => setTarget(null)} onDeleted={() => { setData(l => l.filter(e => e.id !== target.id)); setTarget(null) }} />
      )}
    </Page>
  )
}
