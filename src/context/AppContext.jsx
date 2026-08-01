import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_STUDENTS } from '../data/students'
import { createId, readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage'

const AppContext = createContext(null)

function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.students)) writeStorage(STORAGE_KEYS.students, DEFAULT_STUDENTS)
  if (!localStorage.getItem(STORAGE_KEYS.attendance)) writeStorage(STORAGE_KEYS.attendance, [])
  if (!localStorage.getItem(STORAGE_KEYS.activities)) writeStorage(STORAGE_KEYS.activities, [])
  if (!localStorage.getItem(STORAGE_KEYS.certificates)) writeStorage(STORAGE_KEYS.certificates, [])
  if (!localStorage.getItem(STORAGE_KEYS.settings)) {
    writeStorage(STORAGE_KEYS.settings, { totalWorkingDays: 90, applicationTitle: 'Student Attendance Management System' })
  }
}

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [students, setStudents] = useState([])
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [studentActivities, setStudentActivities] = useState([])
  const [uploadedCertificates, setUploadedCertificates] = useState([])
  const [settings, setSettings] = useState({ totalWorkingDays: 90 })
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    initializeStorage()
    setStudents(readStorage(STORAGE_KEYS.students, DEFAULT_STUDENTS))
    setAttendanceRecords(readStorage(STORAGE_KEYS.attendance, []))
    setStudentActivities(readStorage(STORAGE_KEYS.activities, []))
    setUploadedCertificates(readStorage(STORAGE_KEYS.certificates, []))
    setSettings(readStorage(STORAGE_KEYS.settings, { totalWorkingDays: 90 }))
    setReady(true)
  }, [])

  useEffect(() => { if (ready) writeStorage(STORAGE_KEYS.attendance, attendanceRecords) }, [attendanceRecords, ready])
  useEffect(() => { if (ready) writeStorage(STORAGE_KEYS.activities, studentActivities) }, [studentActivities, ready])
  useEffect(() => { if (ready) writeStorage(STORAGE_KEYS.certificates, uploadedCertificates) }, [uploadedCertificates, ready])

  const notify = useCallback((message, type = 'success') => {
    const id = createId('toast')
    setToasts((items) => [...items, { id, message, type }])
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3200)
  }, [])

  const saveAttendanceBatch = useCallback((date, session, drafts) => {
    const now = new Date().toISOString()
    setAttendanceRecords((current) => {
      const untouched = current.filter((item) => !(item.date === date && item.session === session))
      const existingMap = new Map(
        current
          .filter((item) => item.date === date && item.session === session)
          .map((item) => [item.studentRollNo, item]),
      )
      const next = Object.entries(drafts)
        .filter(([, value]) => value?.status)
        .map(([studentRollNo, value]) => {
          const existing = existingMap.get(studentRollNo)
          return {
            id: existing?.id || createId('attendance'),
            studentRollNo,
            date,
            session,
            status: value.status,
            odType: value.status === 'OD' ? value.odType || '' : '',
            odPurpose: value.status === 'OD' ? value.odPurpose || '' : '',
            odLetter: value.status === 'OD' ? value.odLetter || null : null,
            createdAt: existing?.createdAt || now,
            updatedAt: now,
          }
        })
      return [...untouched, ...next]
    })
  }, [])

  const resetAttendanceSession = useCallback((date, session) => {
    setAttendanceRecords((current) => current.filter((item) => !(item.date === date && item.session === session)))
  }, [])

  const addActivity = useCallback((activity) => {
    const createdAt = new Date().toISOString()
    const item = { id: createId('activity'), ...activity, createdAt }
    setStudentActivities((current) => [...current, item])
    if (activity.certificate) {
      setUploadedCertificates((current) => [
        ...current,
        {
          id: createId('certificate'),
          activityId: item.id,
          studentRollNo: activity.studentRollNo,
          fileName: activity.certificate.name,
          uploadedAt: createdAt,
        },
      ])
    }
    return item
  }, [])

  const deleteActivity = useCallback((activityId) => {
    setStudentActivities((current) => current.filter((item) => item.id !== activityId))
    setUploadedCertificates((current) => current.filter((item) => item.activityId !== activityId))
  }, [])

  const value = useMemo(
    () => ({
      ready,
      students,
      attendanceRecords,
      studentActivities,
      uploadedCertificates,
      settings,
      toasts,
      notify,
      saveAttendanceBatch,
      resetAttendanceSession,
      addActivity,
      deleteActivity,
    }),
    [ready, students, attendanceRecords, studentActivities, uploadedCertificates, settings, toasts, notify, saveAttendanceBatch, resetAttendanceSession, addActivity, deleteActivity],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
