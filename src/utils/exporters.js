import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'

export function exportClassCsv(rows, periodLabel) {
  const headers = ['Roll Number', 'Student Name', 'Present Days', 'Absent Days', 'OD Days', 'Certificates', 'Attendance Percentage', 'Status']
  const body = rows.map((row) => [row.rollNo, row.name, row.presentDays, row.absentDays, row.odDays, row.certificates, row.percentage.toFixed(2), row.eligible ? 'Eligible' : 'Below 75%'])
  const csv = [headers, ...body].map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `class-report-${periodLabel.replaceAll(' ', '-').toLowerCase()}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export function exportClassPdf(rows, periodLabel) {
  const doc = new jsPDF({ orientation: 'landscape' })
  doc.setFontSize(16)
  doc.text('Student Attendance Management System', 14, 16)
  doc.setFontSize(11)
  doc.text(`Whole-Class Report — ${periodLabel}`, 14, 24)
  autoTable(doc, {
    startY: 30,
    head: [['Roll No', 'Student Name', 'Present', 'Absent', 'OD', 'Certificates', 'Attendance %', 'Status']],
    body: rows.map((row) => [row.rollNo, row.name, row.presentDays, row.absentDays, row.odDays, row.certificates, row.percentage.toFixed(2), row.eligible ? 'Eligible' : 'Below 75%']),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [79, 70, 229] },
  })
  doc.save(`class-report-${periodLabel.replaceAll(' ', '-').toLowerCase()}.pdf`)
}

export function exportIndividualPdf(report) {
  const doc = new jsPDF()
  doc.setFontSize(16)
  doc.text('Student Attendance Management System', 14, 16)
  doc.setFontSize(11)
  doc.text(`Individual Student Report — ${report.periodLabel}`, 14, 24)
  autoTable(doc, {
    startY: 30,
    body: [
      ['Student Name', report.student.name],
      ['Roll Number', report.student.rollNo],
      ['Report Period', report.periodLabel],
      ['Total Working Days', report.totalWorkingDays],
      ['Present Days', report.stats.presentDays],
      ['Absent Days', report.stats.absentDays],
      ['OD Days', report.stats.odDays],
      ['Attendance Percentage', `${report.stats.percentage.toFixed(2)}%`],
      ['Attendance Status', report.stats.eligible ? 'Eligible' : 'Below 75%'],
      ['Certificates', report.activities.length],
    ],
    theme: 'grid',
    styles: { fontSize: 10 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 65 } },
  })
  let y = doc.lastAutoTable.finalY + 10
  doc.setFontSize(12)
  doc.text('Session Summary', 14, y)
  autoTable(doc, {
    startY: y + 4,
    head: [['Session', 'Present', 'Absent', 'OD']],
    body: [
      ['Forenoon', report.forenoon.present, report.forenoon.absent, report.forenoon.od],
      ['Afternoon', report.afternoon.present, report.afternoon.absent, report.afternoon.od],
    ],
    headStyles: { fillColor: [79, 70, 229] },
  })
  y = doc.lastAutoTable.finalY + 10
  doc.text('Activity and Certificate Details', 14, y)
  autoTable(doc, {
    startY: y + 4,
    head: [['Category', 'Event Name', 'Event Date', 'Certificate']],
    body: report.activities.length ? report.activities.map((item) => [item.category, item.eventName, item.eventDate, item.certificate?.name || '—']) : [['No activities', '—', '—', '—']],
    headStyles: { fillColor: [79, 70, 229] },
  })
  doc.save(`${report.student.rollNo}-${report.periodLabel.replaceAll(' ', '-').toLowerCase()}.pdf`)
}
