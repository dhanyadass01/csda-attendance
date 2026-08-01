import { Award, Download, Eye, FilePlus2, SearchX, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ConfirmDialog, EmptyState, SearchInput } from '../components/Common'
import { useApp } from '../context/AppContext'
import { downloadStoredFile, fileToBase64, openStoredFile, validateUpload } from '../utils/files'
import { formatDate } from '../utils/attendance'

const initialForm = { category: 'Sports', eventName: '', eventDate: '', certificate: null }

export default function Activities() {
  const { students, studentActivities, addActivity, deleteActivity, notify } = useApp()
  const [search, setSearch] = useState('')
  const [selectedRollNo, setSelectedRollNo] = useState(students[0]?.rollNo || '')
  const [form, setForm] = useState(initialForm)
  const [deleteId, setDeleteId] = useState(null)
  const selectedStudent = students.find((item) => item.rollNo === selectedRollNo) || students[0]
  const filteredStudents = students.filter((student) => `${student.rollNo} ${student.name}`.toLowerCase().includes(search.toLowerCase()))
  const activities = useMemo(() => studentActivities.filter((item) => item.studentRollNo === selectedStudent?.rollNo).sort((a, b) => b.eventDate.localeCompare(a.eventDate)), [studentActivities, selectedStudent])

  async function handleFile(event) {
    const file = event.target.files?.[0]
    const validation = validateUpload(file)
    if (!validation.ok) {
      notify(validation.message, 'error')
      event.target.value = ''
      return
    }
    try {
      const converted = await fileToBase64(file)
      setForm((current) => ({ ...current, certificate: converted }))
    } catch (error) {
      notify(error.message, 'error')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.eventName.trim() || !form.eventDate || !form.certificate) return notify('Complete all activity fields and upload a certificate.', 'error')
    try {
      addActivity({ studentRollNo: selectedStudent.rollNo, ...form })
      setForm(initialForm)
      event.currentTarget.reset()
      notify('Student activity saved successfully.')
    } catch (error) {
      notify('LocalStorage is full. Remove older uploads or use a smaller file.', 'error')
    }
  }

  function confirmDelete() {
    deleteActivity(deleteId)
    setDeleteId(null)
    notify('Activity deleted.', 'info')
  }

  return (
    <div className="split-page">
      <aside className="card student-panel">
        <div className="panel-heading"><div><h2>Students</h2><p>Select a student</p></div></div>
        <SearchInput value={search} onChange={setSearch} />
        <div className="student-list">
          {filteredStudents.map((student) => {
            const count = studentActivities.filter((item) => item.studentRollNo === student.rollNo).length
            return <button key={student.rollNo} className={student.rollNo === selectedStudent?.rollNo ? 'active' : ''} onClick={() => setSelectedRollNo(student.rollNo)}><span><strong>{student.name}</strong><small>{student.rollNo}</small></span><em>{count}</em></button>
          })}
          {!filteredStudents.length && <EmptyState icon={SearchX} title="No match" description="Try a different search." />}
        </div>
      </aside>

      <div className="page-stack content-column">
        <section className="card profile-banner"><div><span className="eyebrow">Selected student</span><h2>{selectedStudent?.name}</h2><p>{selectedStudent?.rollNo}</p></div><div className="certificate-total"><Award size={22} /><span><strong>{activities.length}</strong> certificates earned</span></div></section>

        <section className="card form-card">
          <div className="card-heading"><div><h2>Add Activity</h2><p>Store a certificate in browser LocalStorage</p></div><FilePlus2 size={20} /></div>
          <form onSubmit={handleSubmit} className="form-grid activity-form">
            <label className="field"><span>Student Name</span><input value={selectedStudent?.name || ''} readOnly /></label>
            <label className="field"><span>Roll Number</span><input value={selectedStudent?.rollNo || ''} readOnly /></label>
            <label className="field"><span>Activity Category</span><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}><option>Sports</option><option>Technical Event</option><option>Non-Technical Event</option><option>Online Course</option></select></label>
            <label className="field"><span>Event or Course Name</span><input value={form.eventName} onChange={(event) => setForm((current) => ({ ...current, eventName: event.target.value }))} placeholder="Enter event name" /></label>
            <label className="field"><span>Event Date</span><input type="date" value={form.eventDate} onChange={(event) => setForm((current) => ({ ...current, eventDate: event.target.value }))} /></label>
            <label className="field"><span>Certificate Upload</span><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFile} /><small>{form.certificate ? form.certificate.name : 'PDF/JPG/PNG, maximum 2.5 MB'}</small></label>
            <div className="form-submit"><button className="button button-primary" type="submit"><FilePlus2 size={17} /> Save Activity</button></div>
          </form>
        </section>

        <section className="card table-card">
          <div className="card-heading table-heading"><div><h2>Activity Records</h2><p>{activities.length} record(s)</p></div></div>
          {activities.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Category</th><th>Event Name</th><th>Event Date</th><th>Certificate</th><th>Actions</th></tr></thead><tbody>{activities.map((activity) => <tr key={activity.id}><td><span className="category-pill">{activity.category}</span></td><td><strong>{activity.eventName}</strong></td><td>{formatDate(activity.eventDate)}</td><td>{activity.certificate?.name || '—'}</td><td><div className="icon-actions"><button className="icon-button" title="View certificate" onClick={() => openStoredFile(activity.certificate)}><Eye size={18} /></button><button className="icon-button" title="Download certificate" onClick={() => downloadStoredFile(activity.certificate)}><Download size={18} /></button><button className="icon-button danger" title="Delete activity" onClick={() => setDeleteId(activity.id)}><Trash2 size={18} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState icon={Award} title="No activities yet" description="Add the student’s first activity and certificate above." />}
        </section>
      </div>
      <ConfirmDialog open={Boolean(deleteId)} title="Delete activity?" message="This activity and its stored certificate will be permanently removed." confirmLabel="Delete Activity" danger onCancel={() => setDeleteId(null)} onConfirm={confirmDelete} />
    </div>
  )
}
