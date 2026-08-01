import { Check, Eraser, FileText, RefreshCcw, Save, SearchX, UsersRound, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ConfirmDialog, EmptyState, Modal, SearchInput, StatusBadge } from '../components/Common'
import { useApp } from '../context/AppContext'
import { fileToBase64, validateUpload } from '../utils/files'
import { formatNumber, getStudentStats, getTodayISO } from '../utils/attendance'

const blankOd = { odType: 'Inside OD', odPurpose: '', odLetter: null }

export default function Attendance() {
  const { students, attendanceRecords, settings, saveAttendanceBatch, resetAttendanceSession, notify } = useApp()
  const [date, setDate] = useState(getTodayISO())
  const [session, setSession] = useState('Forenoon')
  const [search, setSearch] = useState('')
  const [drafts, setDrafts] = useState({})
  const [odStudent, setOdStudent] = useState(null)
  const [odForm, setOdForm] = useState(blankOd)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmSave, setConfirmSave] = useState(false)

  useEffect(() => {
    const selected = attendanceRecords.filter((item) => item.date === date && item.session === session)
    setDrafts(Object.fromEntries(selected.map((item) => [item.studentRollNo, {
      status: item.status,
      odType: item.odType,
      odPurpose: item.odPurpose,
      odLetter: item.odLetter,
    }])))
  }, [date, session, attendanceRecords])

  const previewRecords = useMemo(() => {
    const other = attendanceRecords.filter((item) => !(item.date === date && item.session === session))
    const preview = Object.entries(drafts).filter(([, value]) => value?.status).map(([studentRollNo, value]) => ({ studentRollNo, date, session, ...value }))
    return [...other, ...preview]
  }, [attendanceRecords, date, session, drafts])

  const filteredStudents = students.filter((student) => `${student.rollNo} ${student.name}`.toLowerCase().includes(search.toLowerCase()))

  function setStatus(rollNo, status) {
    if (status === 'OD') {
      const existing = drafts[rollNo]
      setOdStudent(students.find((student) => student.rollNo === rollNo))
      setOdForm({
        odType: existing?.odType || 'Inside OD',
        odPurpose: existing?.odPurpose || '',
        odLetter: existing?.odLetter || null,
      })
      return
    }
    setDrafts((current) => ({ ...current, [rollNo]: { status, odType: '', odPurpose: '', odLetter: null } }))
  }

  async function handleOdFile(event) {
    const file = event.target.files?.[0]
    const validation = validateUpload(file)
    if (!validation.ok) {
      notify(validation.message, 'error')
      event.target.value = ''
      return
    }
    try {
      const converted = await fileToBase64(file)
      setOdForm((current) => ({ ...current, odLetter: converted }))
    } catch (error) {
      notify(error.message, 'error')
    }
  }

  function saveOd() {
    if (!odForm.odPurpose.trim()) return notify('Enter the purpose of OD.', 'error')
    setDrafts((current) => ({ ...current, [odStudent.rollNo]: { status: 'OD', ...odForm } }))
    setOdStudent(null)
    setOdForm(blankOd)
    notify('OD details added. Click Save Attendance to store them.')
  }

  function saveAttendance() {
    saveAttendanceBatch(date, session, drafts)
    setConfirmSave(false)
    notify(`${session} attendance saved for ${date}.`)
  }

  function resetSession() {
    resetAttendanceSession(date, session)
    setDrafts({})
    setConfirmReset(false)
    notify(`${session} attendance was reset for ${date}.`, 'info')
  }

  const markedCount = Object.values(drafts).filter((item) => item?.status).length

  return (
    <div className="page-stack">
      <section className="card control-card">
        <div className="form-grid attendance-controls">
          <label className="field"><span>Date</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
          <label className="field"><span>Session</span><select value={session} onChange={(event) => setSession(event.target.value)}><option>Forenoon</option><option>Afternoon</option></select></label>
          <button className="button button-secondary control-button" onClick={() => setConfirmReset(true)}><RefreshCcw size={17} /> Refresh Attendance</button>
          <button className="button button-primary control-button" onClick={() => setConfirmSave(true)}><Save size={17} /> Save Attendance</button>
        </div>
        <div className="toolbar-row">
          <SearchInput value={search} onChange={setSearch} />
          <div className="bulk-actions">
            <button className="button button-success-soft" onClick={() => setDrafts(Object.fromEntries(students.map((student) => [student.rollNo, { status: 'Present' }])))}><Check size={17} /> Mark All Present</button>
            <button className="button button-danger-soft" onClick={() => setDrafts(Object.fromEntries(students.map((student) => [student.rollNo, { status: 'Absent' }])))}><X size={17} /> Mark All Absent</button>
            <button className="button button-secondary" onClick={() => setDrafts({})}><Eraser size={17} /> Clear All</button>
          </div>
        </div>
        <div className="selection-summary"><UsersRound size={17} /><span>{markedCount} of {students.length} students marked for {session}</span></div>
      </section>

      <section className="card table-card">
        <div className="table-scroll">
          <table className="data-table attendance-table">
            <thead><tr><th>Roll Number</th><th>Student Name</th><th>Total Working Days</th><th>Present Days</th><th>Absent Days</th><th>OD Days</th><th>Attendance</th><th>Attendance Action</th></tr></thead>
            <tbody>
              {filteredStudents.map((student) => {
                const stats = getStudentStats(student.rollNo, previewRecords, settings.totalWorkingDays)
                const selected = drafts[student.rollNo]?.status
                return (
                  <tr key={student.rollNo}>
                    <td><strong>{student.rollNo}</strong></td><td>{student.name}</td><td>{settings.totalWorkingDays}</td><td>{formatNumber(stats.presentDays)}</td><td>{formatNumber(stats.absentDays)}</td><td>{formatNumber(stats.odDays)}</td><td><StatusBadge percentage={stats.percentage} /></td>
                    <td><div className="status-actions"><button className={`status-button present ${selected === 'Present' ? 'active' : ''}`} onClick={() => setStatus(student.rollNo, 'Present')}>Present</button><button className={`status-button absent ${selected === 'Absent' ? 'active' : ''}`} onClick={() => setStatus(student.rollNo, 'Absent')}>Absent</button><button className={`status-button od ${selected === 'OD' ? 'active' : ''}`} onClick={() => setStatus(student.rollNo, 'OD')}>OD</button></div></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!filteredStudents.length && <EmptyState icon={SearchX} title="No students found" description="Try another student name or roll number." />}
        </div>
      </section>

      <Modal open={Boolean(odStudent)} title={`OD Details — ${odStudent?.name || ''}`} onClose={() => setOdStudent(null)}>
        <div className="modal-body form-stack">
          <label className="field"><span>OD Type</span><select value={odForm.odType} onChange={(event) => setOdForm((current) => ({ ...current, odType: event.target.value }))}><option>Inside OD</option><option>Outside OD</option></select></label>
          <label className="field"><span>Purpose of OD</span><textarea rows="3" value={odForm.odPurpose} onChange={(event) => setOdForm((current) => ({ ...current, odPurpose: event.target.value }))} placeholder="Enter OD purpose" /></label>
          <label className="field file-field"><span>OD Letter Upload <small>(optional)</small></span><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleOdFile} />{odForm.odLetter && <span className="file-chip"><FileText size={15} /> {odForm.odLetter.name}</span>}</label>
        </div>
        <div className="modal-actions"><button className="button button-secondary" onClick={() => setOdStudent(null)}>Cancel</button><button className="button button-primary" onClick={saveOd}>Save OD</button></div>
      </Modal>

      <ConfirmDialog open={confirmReset} title="Reset selected attendance?" message={`This will permanently remove saved attendance for ${date}, ${session} only.`} confirmLabel="Reset Attendance" danger onCancel={() => setConfirmReset(false)} onConfirm={resetSession} />
      <ConfirmDialog open={confirmSave} title="Save attendance?" message={`${markedCount} student attendance records will be saved for ${date}, ${session}. Existing records for this session will be updated.`} confirmLabel="Save Attendance" onCancel={() => setConfirmSave(false)} onConfirm={saveAttendance} />
    </div>
  )
}
