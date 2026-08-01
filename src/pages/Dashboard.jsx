import { Award, CalendarDays, CheckCircle2, Gauge, GraduationCap, UserMinus, UserRoundCheck, Users, XCircle } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '../context/AppContext'
import { buildWeeklyOverview, countStatuses, formatPercentage, getStudentStats, getTodayISO } from '../utils/attendance'

function StatCard({ label, value, icon: Icon, tone = 'neutral' }) {
  return <article className="stat-card"><span className={`stat-icon tone-${tone}`}><Icon size={21} /></span><div><span>{label}</span><strong>{value}</strong></div></article>
}

export default function Dashboard() {
  const { students, attendanceRecords, uploadedCertificates, settings } = useApp()
  const today = getTodayISO()
  const todayRecords = attendanceRecords.filter((item) => item.date === today)
  const statusCounts = countStatuses(todayRecords)
  const todayByStudent = new Map()
  todayRecords.forEach((record) => {
    const statuses = todayByStudent.get(record.studentRollNo) || []
    statuses.push(record.status)
    todayByStudent.set(record.studentRollNo, statuses)
  })
  const todayStudentCounts = { Present: 0, Absent: 0, OD: 0 }
  todayByStudent.forEach((statuses) => {
    const finalStatus = statuses.includes('OD') ? 'OD' : statuses.includes('Absent') ? 'Absent' : 'Present'
    todayStudentCounts[finalStatus] += 1
  })
  const studentStats = students.map((student) => ({ ...student, ...getStudentStats(student.rollNo, attendanceRecords, settings.totalWorkingDays) }))
  const below75 = studentStats.filter((student) => !student.eligible).length
  const average = studentStats.length ? studentStats.reduce((sum, student) => sum + student.percentage, 0) / studentStats.length : 0
  const pieData = [
    { name: 'Present', value: statusCounts.Present },
    { name: 'Absent', value: statusCounts.Absent },
    { name: 'OD', value: statusCounts.OD },
  ]
  const attendanceData = studentStats.map((item) => ({ name: item.rollNo.replace('24BSD', ''), percentage: Number(item.percentage.toFixed(2)) }))
  const weeklyData = buildWeeklyOverview(attendanceRecords)

  return (
    <div className="page-stack">
      <section className="stats-grid">
        <StatCard label="Total Students" value={students.length} icon={Users} tone="purple" />
        <StatCard label="Total Working Days" value={settings.totalWorkingDays} icon={CalendarDays} tone="blue" />
        <StatCard label="Present Today" value={todayStudentCounts.Present} icon={UserRoundCheck} tone="green" />
        <StatCard label="Absent Today" value={todayStudentCounts.Absent} icon={UserMinus} tone="red" />
        <StatCard label="On OD Today" value={todayStudentCounts.OD} icon={GraduationCap} tone="cyan" />
        <StatCard label="Below 75%" value={below75} icon={XCircle} tone="orange" />
        <StatCard label="Class Average" value={formatPercentage(average)} icon={Gauge} tone="indigo" />
        <StatCard label="Certificates" value={uploadedCertificates.length} icon={Award} tone="yellow" />
      </section>

      <section className="charts-grid">
        <article className="card chart-card">
          <div className="card-heading"><div><h2>Today’s Status Comparison</h2><p>Session-level Present, Absent, and OD records</p></div><CheckCircle2 size={20} /></div>
          <div className="chart-wrap">
            {pieData.some((item) => item.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}><Cell fill="#16a34a" /><Cell fill="#dc2626" /><Cell fill="#2563eb" /></Pie><Tooltip /><Legend /></PieChart>
              </ResponsiveContainer>
            ) : <div className="chart-empty">No attendance marked for today.</div>}
          </div>
        </article>
        <article className="card chart-card chart-card-wide">
          <div className="card-heading"><div><h2>Student Attendance Percentage</h2><p>Based on the 90-day academic period</p></div></div>
          <div className="chart-wrap chart-scroll">
            <div style={{ minWidth: 980, width: '100%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" fontSize={11} /><YAxis domain={[0, 100]} /><Tooltip formatter={(value) => [`${value}%`, 'Attendance']} /><Bar dataKey="percentage" fill="#4f46e5" radius={[5, 5, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </article>
        <article className="card chart-card chart-card-full">
          <div className="card-heading"><div><h2>Weekly Attendance Overview</h2><p>Current week session totals</p></div></div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" /><YAxis /><Tooltip /><Legend /><Bar dataKey="Present" fill="#16a34a" radius={[4, 4, 0, 0]} /><Bar dataKey="Absent" fill="#dc2626" radius={[4, 4, 0, 0]} /><Bar dataKey="OD" fill="#2563eb" radius={[4, 4, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>
    </div>
  )
}
