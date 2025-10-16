import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Funds() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({ id:'', name:'', currency:'USD', vintage:'', aum:'', undrawn:'', status:'' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => api.funds.list().then(setRows).catch(e=> setError(String(e))).finally(()=> setLoading(false))
  useEffect(() => { load() }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    await api.funds.create({ ...form, vintage: toInt(form.vintage), aum: toInt(form.aum), undrawn: toInt(form.undrawn) })
    setForm({ id:'', name:'', currency:'USD', vintage:'', aum:'', undrawn:'', status:'' })
    load()
  }

  const onDelete = async (id) => {
    if (!confirm('确定要删除?')) return
    await api.funds.remove(id)
    load()
  }

  if (loading) return <div>加载中…</div>
  if (error) return <div>出错了：{error}</div>

  return (
    <div className="stack">
      <div className="space-between">
        <div className="section-title">基金列表</div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>名称</th><th>币种</th><th>年份</th><th>AUM</th><th>Undrawn</th><th>状态</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.name}</td>
                <td>{r.currency}</td>
                <td>{r.vintage}</td>
                <td>{fmt(r.aum)}</td>
                <td>{fmt(r.undrawn)}</td>
                <td>{r.status}</td>
                <td><button className="btn danger" onClick={()=> onDelete(r.id)}>删除</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="sub">新建基金</div>
        <form className="form-grid" onSubmit={onSubmit}>
          <input className="input col-3" placeholder="ID" value={form.id} onChange={e=> setForm(v=>({...v,id:e.target.value}))} required />
          <input className="input col-3" placeholder="名称" value={form.name} onChange={e=> setForm(v=>({...v,name:e.target.value}))} required />
          <select className="select col-2" value={form.currency} onChange={e=> setForm(v=>({...v,currency:e.target.value}))}>
            <option>USD</option><option>CNY</option><option>EUR</option>
          </select>
          <input className="input col-2" placeholder="年份" value={form.vintage} onChange={e=> setForm(v=>({...v,vintage:e.target.value}))} />
          <input className="input col-2" placeholder="AUM" value={form.aum} onChange={e=> setForm(v=>({...v,aum:e.target.value}))} />
          <input className="input col-2" placeholder="Undrawn" value={form.undrawn} onChange={e=> setForm(v=>({...v,undrawn:e.target.value}))} />
          <input className="input col-2" placeholder="状态" value={form.status} onChange={e=> setForm(v=>({...v,status:e.target.value}))} />
          <div className="col-6"><button className="btn primary" type="submit">保存</button></div>
        </form>
      </div>
    </div>
  )
}

function toInt(x){ const n = parseInt(x,10); return Number.isFinite(n)? n:0 }
function fmt(n){ return new Intl.NumberFormat().format(Number(n||0)) }

