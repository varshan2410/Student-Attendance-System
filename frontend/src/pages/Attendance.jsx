import React, { useEffect, useMemo, useState } from 'react'
import { listClasses, listStudents, markAttendance, attendanceByDate } from '../lib/api'

export default function Attendance(){
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [classId, setClassId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0,10))
  const [rows, setRows] = useState([])

  async function refresh(){
    const cs = await listClasses(); setClasses(cs)
    const ss = await listStudents(); setStudents(ss)
  }
  useEffect(()=>{ refresh() }, [])

  useEffect(()=>{
    (async ()=>{
      const data = await attendanceByDate(date, classId || undefined)
      setRows(data)
    })()
  }, [date, classId])

  const filtered = useMemo(()=>{
    return students.filter(s => classId ? s.class_id === Number(classId) : true)
  }, [students, classId])

  function statusOf(studentId){
    const rec = rows.find(r => r.student_id === studentId)
    return rec?.status
  }

  async function mark(studentId, status){
    await markAttendance({ studentId, date, status })
    const data = await attendanceByDate(date, classId || undefined)
    setRows(data)
  }

  return (
    <div className="card">
      <div className="flex flex-wrap gap-3 mb-4">
        <select className="input max-w-xs" value={classId} onChange={e=>setClassId(e.target.value)}>
          <option value="">All classes</option>
          {classes.map(c=> <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="date" className="input max-w-xs" value={date} onChange={e=>setDate(e.target.value)} />
      </div>

      <table className="table">
        <thead><tr><th>Name</th><th>Roll</th><th>Class</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {filtered.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.roll_no}</td>
              <td>{s.class_name || '—'}</td>
              <td>
                {statusOf(s.id) ? (
                  <span className={`badge ${statusOf(s.id)==='Present' ? 'present' : 'absent'}`}>
                    {statusOf(s.id)}
                  </span>
                ) : <span className="text-slate-400">Not marked</span>}
              </td>
              <td className="space-x-2">
                <button className="btn" onClick={()=>mark(s.id,'Present')}>Present</button>
                <button className="btn" onClick={()=>mark(s.id,'Absent')}>Absent</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
