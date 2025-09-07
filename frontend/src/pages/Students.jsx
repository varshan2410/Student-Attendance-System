import React, { useEffect, useState } from 'react'
import { listClasses, listStudents, createStudent, updateStudent, deleteStudent, createClass } from '../lib/api'

export default function Students(){
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [form, setForm] = useState({ name:'', rollNo:'', classId:'' })
  const [editing, setEditing] = useState(null)
  const [newClassName, setNewClassName] = useState('')

  async function refresh(){
    setClasses(await listClasses())
    setStudents(await listStudents())
  }
  useEffect(()=>{ refresh() }, [])

  async function submit(e){
    e.preventDefault()
    if(editing){
      await updateStudent(editing.id, { name: form.name, rollNo: form.rollNo, classId: form.classId || null })
      setEditing(null)
    }else{
      await createStudent({ name: form.name, rollNo: form.rollNo, classId: form.classId || null })
    }
    setForm({ name:'', rollNo:'', classId:'' })
    refresh()
  }

  function startEdit(s){
    setEditing(s)
    setForm({ name: s.name, rollNo: s.roll_no, classId: s.class_id || '' })
  }

  async function destroy(id){
    if(confirm('Delete this student?')){
      await deleteStudent(id); refresh()
    }
  }

  async function addClass(e){
    e.preventDefault()
    if(!newClassName.trim()) return
    await createClass(newClassName.trim())
    setNewClassName('')
    setClasses(await listClasses())
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card">
        <h2 className="text-lg mb-3">{editing ? 'Edit Student' : 'Add Student'}</h2>
        <form onSubmit={submit} className="grid gap-3">
          <input className="input" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          <input className="input" placeholder="Roll No" value={form.rollNo} onChange={e=>setForm({...form, rollNo:e.target.value})}/>
          <select className="input" value={form.classId} onChange={e=>setForm({...form, classId:e.target.value})}>
            <option value="">(no class)</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex gap-2">
            <button className="btn btn-primary">{editing ? 'Save' : 'Add'}</button>
            {editing && <button type="button" className="btn" onClick={()=>{setEditing(null);setForm({name:'',rollNo:'',classId:''})}}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="text-lg mb-3">Students</h2>
        <table className="table">
          <thead><tr><th>Name</th><th>Roll</th><th>Class</th><th></th></tr></thead>
          <tbody>
            {students.map(s => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.roll_no}</td>
                <td>{s.class_name || '—'}</td>
                <td className="text-right">
                  <button className="btn mr-2" onClick={()=>startEdit(s)}>Edit</button>
                  <button className="btn" onClick={()=>destroy(s.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card md:col-span-2">
        <h2 className="text-lg mb-3">Classes</h2>
        <form className="flex gap-2" onSubmit={addClass}>
          <input className="input" placeholder="New class name (e.g., EE-2025)" value={newClassName} onChange={e=>setNewClassName(e.target.value)} />
          <button className="btn btn-primary">Add Class</button>
        </form>
        <div className="mt-2 text-sm text-slate-300">Existing: {classes.map(c=>c.name).join(', ') || '—'}</div>
      </div>
    </div>
  )
}
