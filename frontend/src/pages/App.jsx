import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Login from './Login'
import Dashboard from './Dashboard'
import Students from './Students'
import Attendance from './Attendance'
import Reports from './Reports'

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const navigate = useNavigate()

  useEffect(()=>{
    if(!token) navigate('/login')
  }, [token])

  function doLogout(){
    localStorage.removeItem('token')
    setToken('')
    navigate('/login')
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-slate-800 bg-slate-900">
        <div className="max-w-6xl mx-auto p-4 flex items-center gap-4">
          <span className="font-semibold">Attendance Pro</span>
          {token && (
            <>
              <Link className="btn" to="/">Dashboard</Link>
              <Link className="btn" to="/students">Students</Link>
              <Link className="btn" to="/attendance">Attendance</Link>
              <Link className="btn" to="/reports">Reports</Link>
              <button className="btn ml-auto" onClick={doLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/login" element={<Login onLogin={(t)=>{localStorage.setItem('token', t); setToken(t)}}/>} />
          <Route path="/" element={<RequireAuth token={token}><Dashboard/></RequireAuth>} />
          <Route path="/students" element={<RequireAuth token={token}><Students/></RequireAuth>} />
          <Route path="/attendance" element={<RequireAuth token={token}><Attendance/></RequireAuth>} />
          <Route path="/reports" element={<RequireAuth token={token}><Reports/></RequireAuth>} />
        </Routes>
      </div>
    </div>
  )
}

function RequireAuth({ token, children }){
  if(!token) return <p className="p-4">Not logged in</p>
  return children
}
