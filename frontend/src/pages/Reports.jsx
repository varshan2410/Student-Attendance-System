import React, { useEffect, useState } from 'react'
import { listStudents, studentReport } from '../lib/api'

export default function Reports(){
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState('')
  const [summary, setSummary] = useState(null)

  useEffect(()=>{ (async()=>{ setStudents(await listStudents()) })() }, [])

  useEffect(()=>{
    (async ()=>{
      if(selected){
        setSummary(await studentReport(Number(selected)))
      }else{
        setSummary(null)
      }
    })()
  }, [selected])

  return (
    <div className="card">
      <h2 className="text-lg mb-3">Student Report</h2>
      <div className="flex items-center gap-3 mb-3">
        <select className="input max-w-xs" value={selected} onChange={e=>setSelected(e.target.value)}>
          <option value="">Select student</option>
          {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.roll_no})</option>)}
        </select>
      </div>

      {summary ? (
        <div className="grid grid-cols-3 gap-3">
          <div className="card"><div className="text-slate-400 text-sm">Total Days</div><div className="text-2xl">{summary.total}</div></div>
          <div className="card"><div className="text-slate-400 text-sm">Present</div><div className="text-2xl">{summary.present}</div></div>
          <div className="card"><div className="text-slate-400 text-sm">% Attendance</div><div className="text-2xl">{summary.percent}%</div></div>
        </div>
      ) : (
        <p className="text-slate-300">Choose a student to see summary.</p>
      )}
    </div>
  )
}
