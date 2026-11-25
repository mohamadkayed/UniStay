import { useState } from 'react'
import { Pencil, Plus, RotateCw } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import DataTable from '../../../components/ui/DataTable'
import Loader from '../../../components/ui/Loader'
import useFetch from '../../../hooks/useFetch'
import { getAdminUniversities, updateCampus, updateUniversity } from '../../../services/adminService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import ActiveToggle from './ActiveToggle'
import CampusModal from './CampusModal'
import UniversityModal from './UniversityModal'

// Two levels, like the database: a university (LIU) has campuses (Beirut, Tripoli...).
// Students and listings point to a CAMPUS, so the campus is what students choose and what has a location.
// Nothing is deleted: deactivating hides it from the choices, and everyone who already points to it keeps working.
function UniversitiesTab() {
  const { data: universities, isLoading, error, refetch } = useFetch(getAdminUniversities, [])
  // The open modal: { type: 'university' or 'campus', item (null = add) }, or null
  const [modal, setModal] = useState(null)
  const [togglingId, setTogglingId] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const showResult = (message) => {
    setModal(null)
    setErrorMessage('')
    setSuccessMessage(message)
    refetch()
  }

  // Flips isActive, sending the other fields unchanged (PUT replaces them all)
  const handleToggle = async (type, item) => {
    setSuccessMessage('')
    setErrorMessage('')
    setTogglingId(item._id)
    const isActive = !item.isActive
    try {
      if (type === 'university') await updateUniversity(item._id, { name: item.name, shortName: item.shortName, isActive })
      else await updateCampus(item._id, { name: item.name, city: item.city, lat: item.lat, lng: item.lng, isActive })
      const name = type === 'university' ? item.shortName : `${item.universityShortName} – ${item.name}`
      showResult(isActive ? `${name} is active again: students can choose it.` : `${name} is hidden from the choices. Students and listings that already use it keep it.`)
    } catch (toggleError) {
      setErrorMessage(getErrorMessage(toggleError, 'Could not save the change. Please try again.'))
    } finally {
      setTogglingId('')
    }
  }

  if (isLoading && !universities) return <div className="py-24"><Loader size={32} label="Loading universities" /></div>
  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
      </Alert>
    )
  }

  // One row per campus, with its university's short name (and whether the university itself is active)
  const campuses = universities.flatMap((university) => university.campuses.map((campus) => ({
    ...campus, universityShortName: university.shortName, isUniversityActive: university.isActive,
  })))
  const editButton = (type, item, name) => (
    <Button variant="ghost" onClick={() => setModal({ type, item })}><Pencil size={16} aria-hidden="true" />Edit<span className="sr-only"> {name}</span></Button>
  )

  const universityColumns = [
    { key: 'name', label: 'University', render: (row) => <><p className="font-semibold">{row.shortName}</p><p className="text-neutral-500">{row.name}</p></> },
    { key: 'campuses', label: 'Campuses', render: (row) => row.campuses.length },
    { key: 'active', label: 'Active', render: (row) => <ActiveToggle isActive={row.isActive} isLoading={togglingId === row._id} label={`${row.shortName} is active`} onToggle={() => handleToggle('university', row)} /> },
    { key: 'edit', label: '', render: (row) => editButton('university', row, row.shortName) },
  ]
  const campusColumns = [
    {
      key: 'name',
      label: 'Campus',
      render: (row) => (
        <div className="min-w-40">
          <p className="font-semibold">{row.universityShortName} – {row.name}</p>
          {!row.isUniversityActive && <p className="text-xs text-neutral-500">Hidden: its university is inactive</p>}
        </div>
      ),
    },
    { key: 'city', label: 'City' },
    { key: 'studentsCount', label: 'Students' },
    { key: 'listingsCount', label: 'Listings' },
    { key: 'active', label: 'Active', render: (row) => <ActiveToggle isActive={row.isActive} isLoading={togglingId === row._id} label={`${row.universityShortName} – ${row.name} is active`} onToggle={() => handleToggle('campus', row)} /> },
    { key: 'edit', label: '', render: (row) => editButton('campus', row, `${row.universityShortName} – ${row.name}`) },
  ]

  return (
    <div className="space-y-8">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}
      <Alert type="info">There is no delete: students and listings point to these campuses. Deactivating removes one from the choices without breaking them.</Alert>

      <section aria-labelledby="campuses-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="campuses-title" className="text-lg font-bold">Campuses <span className="font-normal text-neutral-500">· what students choose</span></h2>
          <Button onClick={() => setModal({ type: 'campus', item: null })}><Plus size={16} aria-hidden="true" />Add campus</Button>
        </div>
        <DataTable caption="Campuses" columns={campusColumns} rows={campuses} emptyTitle="No campuses yet" />
      </section>

      <section aria-labelledby="universities-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="universities-title" className="text-lg font-bold">Universities</h2>
          <Button variant="secondary" onClick={() => setModal({ type: 'university', item: null })}><Plus size={16} aria-hidden="true" />Add university</Button>
        </div>
        <DataTable caption="Universities" columns={universityColumns} rows={universities} emptyTitle="No universities yet" />
      </section>

      {modal?.type === 'university' && <UniversityModal key={modal.item?._id || 'new'} university={modal.item} onClose={() => setModal(null)} onDone={showResult} />}
      {modal?.type === 'campus' && (
        <CampusModal key={modal.item?._id || 'new'} campus={modal.item} universities={universities} onClose={() => setModal(null)} onDone={showResult} />
      )}
    </div>
  )
}

export default UniversitiesTab
