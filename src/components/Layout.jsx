import { useState } from 'react'
import { Activity, BarChart3, CalendarCheck2, GraduationCap, Menu, UsersRound, X } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Toasts } from './Common'

const links = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/attendance', label: 'Mark Attendance', icon: CalendarCheck2 },
  { to: '/activities', label: 'Student Activities', icon: Activity },
  { to: '/reports', label: 'Reports', icon: UsersRound },
]

const pageTitles = {
  '/': ['Dashboard', 'Class attendance overview and insights'],
  '/attendance': ['Mark Attendance', 'Manage forenoon and afternoon attendance'],
  '/activities': ['Student Activities', 'Store activities and certificate records'],
  '/reports': ['Reports', 'Generate weekly and monthly attendance reports'],
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { toasts } = useApp()
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles['/']

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="brand-row">
          <span className="brand-icon"><GraduationCap size={25} /></span>
          <div><strong>Attendance</strong><span>Management System</span></div>
          <button className="icon-button sidebar-close" onClick={() => setOpen(false)} aria-label="Close sidebar"><X size={20} /></button>
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><span>Academic period</span><strong>90 working days</strong></div>
      </aside>
      {open && <button className="sidebar-overlay" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <div className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setOpen(true)} aria-label="Open sidebar"><Menu size={22} /></button>
          <div><h1>{title}</h1><p>{subtitle}</p></div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
      <Toasts toasts={toasts} />
    </div>
  )
}
