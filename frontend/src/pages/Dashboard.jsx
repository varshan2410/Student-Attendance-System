import React from 'react'

export default function Dashboard(){
  return (
    <div className="grid md:grid-cols-3 gap-4">
      <div className="card">
        <h2 className="text-lg mb-1">Welcome</h2>
        <p className="text-sm text-slate-300">Use the navigation to manage students, mark attendance, and view reports.</p>
      </div>
      <div className="card">
        <h2 className="text-lg mb-1">Today</h2>
        <p className="text-sm text-slate-300">Go to Attendance to mark today's presence.</p>
      </div>
      <div className="card">
        <h2 className="text-lg mb-1">Tips</h2>
        <ul className="list-disc pl-5 text-sm text-slate-300">
          <li>Create classes first</li>
          <li>Add students with roll numbers</li>
          <li>Mark or update attendance by date</li>
        </ul>
      </div>
    </div>
  )
}
