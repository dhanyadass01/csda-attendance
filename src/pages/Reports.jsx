import { Download, FileDown, FileText, Printer, SearchX, SlidersHorizontal, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState, SearchInput, StatusBadge } from '../components/Common'
import { useApp } from '../context/AppContext'
import { exportClassCsv, exportClassPdf, exportIndividualPdf } from '../utils/exporters'
import { filterByRange, formatDate, formatNumber, getISOWeekRange, getMonthRange, getPeriodWorkingDays, getSessionSummary, getStudentStats } from '../utils/attendance'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function getCurrentISOWeek() {
  const date = new Date()
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - (utcDate.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1))
  return Math.ceil((((utcDate - yearStart) / 86400000) + 1) / 7)
}

export default function Reports() {
  const { students, attendanceRecords, studentActivities, notify } = useApp()
  const now = new Date()
  const [studentSearch, setStudentSearch] = useState('')
  const [selectedRollNo, setSelectedRollNo] = useState(students[0]?.rollNo || '')
  const [reportType, setReportType] = useState('weekly')
  const currentWeek = getCurrentISOWeek()
  const [week, setWeek] = useState(currentWeek)
  const [month, setMonth] = useState(now.getMonth())
  const [year, setYear] = useState(now.getFullYear())
  const [generated, setGenerated] = useState({ type: 'weekly', week: currentWeek, month: now.getMonth(), year: now.getFullYear() })
  const [classSearch, setClassSearch] = useState('')
  const [sort, setSort] = useState('roll')
  const [belowOnly, setBelowOnly] = useState(false)

  const range = generated.type === 'weekly' ? getISOWeekRange(generated.year, Number(generated.week)) : getMonthRange(generated.year, Number(generated.month))
  const periodLabel = generated.type === 'weekly'
    ? `Week ${generated.week}, ${generated.year} (${formatDate(range.start)} – ${formatDate(range.end)})`
    : `${MONTHS[generated.month]} ${generated.year}`
  const periodRecords = useMemo(() => filterByRange(attendanceRecords, range), [attendanceRecords, range.start, range.end])
  const totalWorkingDays = getPeriodWorkingDays(periodRecords)
  const selectedStudent = students.find((item) => item.rollNo === selectedRollNo) || students[0]
  const filteredStudents = students.filter((student) => `${student.rollNo} ${student.name}`.toLowerCase().includes(studentSearch.toLowerCase()))
  const activities = studentActivities.filter((item) => item.studentRollNo === selectedStudent?.rollNo && item.eventDate >= range.start && item.eventDate <= range.end)
  const stats = getStudentStats(selectedStudent?.rollNo, periodRecords, totalWorkingDays)
  const forenoon = getSessionSummary(periodRecords, selectedStudent?.rollNo, 'Forenoon')
  const afternoon = getSessionSummary(periodRecords, selectedStudent?.rollNo, 'Afternoon')
  const report = { student: selectedStudent, periodLabel, totalWorkingDays, stats, forenoon, afternoon, activities }

  const classRows = useMemo(() => students.map((student) => {
    const studentStats = getStudentStats(student.rollNo, periodRecords, totalWorkingDays)
    return {
      ...student,
      ...studentStats,
      certificates: studentActivities.filter((item) => item.studentRollNo === student.rollNo && item.eventDate >= range.start && item.eventDate <= range.end).length,
    }
  }), [students, periodRecords, totalWorkingDays, studentActivities, range.start, range.end])

  const visibleRows = classRows
    .filter((row) => `${row.rollNo} ${row.name}`.toLowerCase().includes(classSearch.toLowerCase()))
    .filter((row) => !belowOnly || !row.eligible)
    .sort((a, b) => sort === 'asc' ? a.percentage - b.percentage : sort === 'desc' ? b.percentage - a.percentage : a.rollNo.localeCompare(b.rollNo))

  function generate(type = reportType) {
    setReportType(type)
    setGenerated({ type, week, month, year })
    notify(`${type === 'weekly' ? 'Weekly' : 'Monthly'} report generated.`)
  }

  function printSection(sectionId) {
    document.body.dataset.printSection = sectionId
    window.print()
    window.setTimeout(() => delete document.body.dataset.printSection, 300)
  }

  return (
    <div className="page-stack">
      <section className="card report-controls">
        <div className="report-filter-row">
          <div className="segmented"><button className={reportType === 'weekly' ? 'active' : ''} onClick={() => setReportType('weekly')}>Weekly Report</button><button className={reportType === 'monthly' ? 'active' : ''} onClick={() => setReportType('monthly')}>Monthly Report</button></div>
          {reportType === 'weekly' ? <label className="field compact"><span>Week</span><input type="number" min="1" max="53" value={week} onChange={(event) => setWeek(Number(event.target.value))} /></label> : <label className="field compact"><span>Month</span><select value={month} onChange={(event) => setMonth(Number(event.target.value))}>{MONTHS.map((name, index) => <option value={index} key={name}>{name}</option>)}</select></label>}
          <label className="field compact"><span>Year</span><input type="number" min="2020" max="2100" value={year} onChange={(event) => setYear(Number(event.target.value))} /></label>
          <button className="button button-primary" onClick={() => generate()}><FileText size={17} /> Generate Report</button>
        </div>
        <p className="period-note">Showing actual saved attendance records for <strong>{periodLabel}</strong>.</p>
      </section>

      <section className="split-page report-split">
        <aside className="card student-panel report-student-panel">
          <div className="panel-heading"><div><h2>Individual Report</h2><p>Select a student</p></div></div>
          <SearchInput value={studentSearch} onChange={setStudentSearch} />
          <div className="student-list compact-list">{filteredStudents.map((student) => <button key={student.rollNo} className={student.rollNo === selectedStudent?.rollNo ? 'active' : ''} onClick={() => setSelectedRollNo(student.rollNo)}><span><strong>{student.name}</strong><small>{student.rollNo}</small></span></button>)}{!filteredStudents.length && <EmptyState icon={SearchX} title="No match" description="Try another search." />}</div>
        </aside>

        <article className="card individual-report printable-section" id="individual-report">
          <div className="report-title-row"><div><span className="eyebrow">Individual Student Report</span><h2>{selectedStudent?.name}</h2><p>{selectedStudent?.rollNo} • {periodLabel}</p></div><span className="report-avatar"><UserRound size={28} /></span></div>
          <div className="report-metrics">
            <div><span>Total Working Days</span><strong>{formatNumber(totalWorkingDays)}</strong></div><div><span>Present Days</span><strong>{formatNumber(stats.presentDays)}</strong></div><div><span>Absent Days</span><strong>{formatNumber(stats.absentDays)}</strong></div><div><span>OD Days</span><strong>{formatNumber(stats.odDays)}</strong></div><div><span>Certificates</span><strong>{activities.length}</strong></div><div><span>Attendance</span><StatusBadge percentage={stats.percentage} /></div>
          </div>
          <div className="session-grid"><div><h3>Forenoon Summary</h3><p>Present <strong>{formatNumber(forenoon.present)}</strong></p><p>Absent <strong>{formatNumber(forenoon.absent)}</strong></p><p>OD <strong>{formatNumber(forenoon.od)}</strong></p></div><div><h3>Afternoon Summary</h3><p>Present <strong>{formatNumber(afternoon.present)}</strong></p><p>Absent <strong>{formatNumber(afternoon.absent)}</strong></p><p>OD <strong>{formatNumber(afternoon.od)}</strong></p></div><div className={`eligibility-box ${stats.eligible ? 'eligible' : 'below'}`}><span>Attendance Status</span><strong>{stats.eligible ? 'Eligible' : 'Below 75%'}</strong><small>OD is included as effective attendance.</small></div></div>
          <div className="report-subsection"><h3>Activity and Certificate Details</h3>{activities.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Category</th><th>Event Name</th><th>Event Date</th><th>Certificate</th></tr></thead><tbody>{activities.map((item) => <tr key={item.id}><td>{item.category}</td><td>{item.eventName}</td><td>{formatDate(item.eventDate)}</td><td>{item.certificate?.name || '—'}</td></tr>)}</tbody></table></div> : <p className="muted-message">No activities in this report period.</p>}</div>
          <div className="report-actions no-print"><button className="button button-secondary" onClick={() => printSection('individual-report')}><Printer size={17} /> Print Report</button><button className="button button-primary" onClick={() => exportIndividualPdf(report)}><Download size={17} /> Download PDF</button></div>
        </article>
      </section>

      <section className="card class-report printable-section" id="class-report">
        <div className="card-heading class-report-heading"><div><span className="eyebrow">Whole-Class Report</span><h2>{periodLabel}</h2><p>{visibleRows.length} of {students.length} students shown</p></div><div className="class-generate-buttons no-print"><button className="button button-secondary" onClick={() => generate('weekly')}>Generate Weekly Class Report</button><button className="button button-secondary" onClick={() => generate('monthly')}>Generate Monthly Class Report</button></div></div>
        <div className="class-toolbar no-print"><SearchInput value={classSearch} onChange={setClassSearch} placeholder="Search class report..." /><label className="field compact inline-field"><SlidersHorizontal size={16} /><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="roll">Sort by Roll Number</option><option value="desc">Attendance: High to Low</option><option value="asc">Attendance: Low to High</option></select></label><label className="check-field"><input type="checkbox" checked={belowOnly} onChange={(event) => setBelowOnly(event.target.checked)} /> Below 75% only</label></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>Roll Number</th><th>Student Name</th><th>Present Days</th><th>Absent Days</th><th>OD Days</th><th>Certificates</th><th>Attendance</th><th>Status</th></tr></thead><tbody>{visibleRows.map((row) => <tr key={row.rollNo}><td><strong>{row.rollNo}</strong></td><td>{row.name}</td><td>{formatNumber(row.presentDays)}</td><td>{formatNumber(row.absentDays)}</td><td>{formatNumber(row.odDays)}</td><td>{row.certificates}</td><td><StatusBadge percentage={row.percentage} /></td><td><span className={`text-status ${row.eligible ? 'success' : 'danger'}`}>{row.eligible ? 'Eligible' : 'Below 75%'}</span></td></tr>)}</tbody></table>{!visibleRows.length && <EmptyState icon={SearchX} title="No students to display" description="Change the search or below-75% filter." />}</div>
        <div className="report-actions no-print"><button className="button button-secondary" onClick={() => printSection('class-report')}><Printer size={17} /> Print Report</button><button className="button button-primary" onClick={() => exportClassPdf(visibleRows, periodLabel)}><FileDown size={17} /> Download PDF</button><button className="button button-secondary" onClick={() => exportClassCsv(visibleRows, periodLabel)}><Download size={17} /> Export CSV</button></div>
      </section>
    </div>
  )
}
