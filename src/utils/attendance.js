export const SESSION_VALUE = 0.5

export function getTodayISO() {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function getStudentStats(rollNo, records, totalWorkingDays = 90) {
  const studentRecords = records.filter((item) => item.studentRollNo === rollNo)
  const presentDays = studentRecords.filter((item) => item.status === 'Present').length * SESSION_VALUE
  const absentDays = studentRecords.filter((item) => item.status === 'Absent').length * SESSION_VALUE
  const odDays = studentRecords.filter((item) => item.status === 'OD').length * SESSION_VALUE
  const effectivePresent = presentDays + odDays
  const percentage = totalWorkingDays > 0 ? (effectivePresent / totalWorkingDays) * 100 : 0

  return {
    presentDays,
    absentDays,
    odDays,
    effectivePresent,
    percentage: Math.min(percentage, 100),
    eligible: percentage >= 75,
  }
}

export function countStatuses(records) {
  return records.reduce(
    (acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1
      return acc
    },
    { Present: 0, Absent: 0, OD: 0 },
  )
}

export function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export function formatPercentage(value) {
  return `${Number(value || 0).toFixed(2)}%`
}

export function getISOWeekRange(year, week) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7)
  const day = simple.getDay() || 7
  const monday = new Date(simple)
  if (day <= 4) monday.setDate(simple.getDate() - day + 1)
  else monday.setDate(simple.getDate() + 8 - day)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return { start: toISO(monday), end: toISO(sunday) }
}

export function getMonthRange(year, monthIndex) {
  const start = new Date(year, monthIndex, 1)
  const end = new Date(year, monthIndex + 1, 0)
  return { start: toISO(start), end: toISO(end) }
}

export function toISO(date) {
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function filterByRange(records, range) {
  return records.filter((record) => record.date >= range.start && record.date <= range.end)
}

export function getPeriodWorkingDays(records) {
  const sessions = new Set(records.map((item) => `${item.date}-${item.session}`))
  return sessions.size * SESSION_VALUE
}

export function getSessionSummary(records, rollNo, session) {
  const target = records.filter((item) => item.studentRollNo === rollNo && item.session === session)
  const counts = countStatuses(target)
  return {
    present: counts.Present * SESSION_VALUE,
    absent: counts.Absent * SESSION_VALUE,
    od: counts.OD * SESSION_VALUE,
  }
}

export function formatDate(dateString) {
  if (!dateString) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(`${dateString}T00:00:00`),
  )
}

export function buildWeeklyOverview(records) {
  const today = new Date()
  const day = today.getDay() || 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - day + 1)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    const iso = toISO(date)
    const dayRecords = records.filter((item) => item.date === iso)
    const counts = countStatuses(dayRecords)
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      Present: counts.Present,
      Absent: counts.Absent,
      OD: counts.OD,
    }
  })
}
