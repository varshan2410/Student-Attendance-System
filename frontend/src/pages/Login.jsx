import React, { useState } from 'react'
import { login } from '../lib/api'
import { useNavigate } from 'react-router-dom'

export default function Login({ onLogin }){
  const [username, setU] = useState('admin')
  const [password, setP] = useState('admin123')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(e){
    e.preventDefault()
    setError('')
    try{
      const { token } = await login(username, password)
      onLogin(token)
      navigate('/')
    }catch(e){
      setError('Invalid credentials')
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-16 card">
      <h1 className="text-xl mb-3">Login</h1>
      <form onSubmit={submit} className="grid gap-3">
        <input className="input" placeholder="Username" value={username} onChange={e=>setU(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={e=>setP(e.target.value)} />
        {error && <div className="text-rose-400 text-sm">{error}</div>}
        <button className="btn btn-primary">Sign in</button>
        <p className="text-xs text-slate-400">Default admin: admin / admin123</p>
      </form>
    </div>
  )
}
