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
import { t } from '../../../utils/i18n'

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
      showResult(isActive ? t('{0} is active again: students can choose it.', [name]) : t('{0} is hidden from the choices. Students and listings that already use it keep it.', [name]))
    } catch (toggleError) {
      setErrorMessage(getErrorMessage(toggleError, t('Could not save the change. Please try again.')))
    } finally {
      setTogglingId('')
    }
  }

  if (isLoading && !universities) return <div className="py-24"><Loader size={32} label={t('Loading universities')} /></div>
  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  }

  // One row per campus, with its university's short name (and whether the university itself is active)
  const campuses = universities.flatMap((university) => university.campuses.map((campus) => ({
    ...campus, universityShortName: university.shortName, isUniversityActive: university.isActive,
  })))
  const editButton = (type, item, name) => (
    <Button variant="ghost" onClick={() => setModal({ type, item })}><Pencil size={16} aria-hidden="true" />{t('Edit')}<span className="sr-only"> {name}</span></Button>
  )

  const universityColumns = [
    { key: 'name', label: t('University'), render: (row) => <><p className="font-semibold">{row.shortName}</p><p className="text-neutral-500">{row.name}</p></> },
    { key: 'campuses', label: t('Campuses'), render: (row) => row.campuses.length },
    { key: 'active', label: t('Active'), render: (row) => <ActiveToggle isActive={row.isActive} isLoading={togglingId === row._id} label={t('{0} is active', [row.shortName])} onToggle={() => handleToggle('university', row)} /> },
    { key: 'edit', label: '', render: (row) => editButton('university', row, row.shortName) },
  ]
  const campusColumns = [
    {
      key: 'name',
      label: t('Campus'),
      render: (row) => (
        <div className="min-w-40">
          <p className="font-semibold">{row.universityShortName} – {row.name}</p>
          {!row.isUniversityActive && <p className="text-xs text-neutral-500">{t('Hidden: its university is inactive')}</p>}
        </div>
      ),
    },
    { key: 'city', label: t('City'), render: (row) => t(row.city) },
    { key: 'studentsCount', label: t('Students') },
    { key: 'listingsCount', label: t('Listings') },
    { key: 'active', label: t('Active'), render: (row) => <ActiveToggle isActive={row.isActive} isLoading={togglingId === row._id} label={t('{0} – {1} is active', [row.universityShortName, row.name])} onToggle={() => handleToggle('campus', row)} /> },
    { key: 'edit', label: '', render: (row) => editButton('campus', row, `${row.universityShortName} – ${row.name}`) },
  ]

  return (
    <div className="space-y-8">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}
      <Alert type="info">{t('There is no delete: students and listings point to these campuses. Deactivating removes one from the choices without breaking them.')}</Alert>

      <section aria-labelledby="campuses-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="campuses-title" className="text-lg font-bold">{t('Campuses')} <span className="font-normal text-neutral-500">{t('· what students choose')}</span></h2>
          <Button onClick={() => setModal({ type: 'campus', item: null })}><Plus size={16} aria-hidden="true" />{t('Add campus')}</Button>
        </div>
        <DataTable caption={t('Campuses')} columns={campusColumns} rows={campuses} emptyTitle={t('No campuses yet')} />
      </section>

      <section aria-labelledby="universities-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="universities-title" className="text-lg font-bold">{t('Universities')}</h2>
          <Button variant="secondary" onClick={() => setModal({ type: 'university', item: null })}><Plus size={16} aria-hidden="true" />{t('Add university')}</Button>
        </div>
        <DataTable caption={t('Universities')} columns={universityColumns} rows={universities} emptyTitle={t('No universities yet')} />
      </section>

      {modal?.type === 'university' && <UniversityModal key={modal.item?._id || 'new'} university={modal.item} onClose={() => setModal(null)} onDone={showResult} />}
      {modal?.type === 'campus' && (
        <CampusModal key={modal.item?._id || 'new'} campus={modal.item} universities={universities} onClose={() => setModal(null)} onDone={showResult} />
      )}
    </div>
  )
}

export default UniversitiesTab
