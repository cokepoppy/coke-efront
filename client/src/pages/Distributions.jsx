import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Distributions() {
  const [rows, setRows] = useState([])
  const [funds, setFunds] = useState([])
  const [form, setForm] = useState({ id:'', fund_id:'', dist_type:'Return', total:'', status:'Posted' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [ds, fs] = await Promise.all([api.dists.list(), api.funds.list()])
      setRows(ds); setFunds(fs)
    } catch (e) { setError(String(e)) } finally { setLoading(false) }
  }
  useEffect(()=>{ load() },[])

  const onSubmit = async (e) => {
    e.preventDefault()
    await api.dists.create({ ...form, total: toInt(form.total) })
    setForm({ id:'', fund_id:'', dist_type:'Return', total:'', status:'Posted' })
    load()
  }

  const onDelete = async (id) => {
    if (!confirm('确定要删除?')) return
    await api.dists.remove(id)
    load()
  }

  if (loading) return <div>加载中…</div>
  if (error) return <div>出错了：{error}</div>

  return (
    <div className="stack">
      <div className="space-between">
        <div className="section-title">分配（Distributions）</div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>#</th><th>基金</th><th>类型</th><th>总额</th><th>状态</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.fund_name || r.fund_id}</td>
                <td>{r.dist_type}</td>
                <td>{fmt(r.total)}</td>
                <td>{r.status}</td>
                <td><button className="btn danger" onClick={()=> onDelete(r.id)}>删除</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="sub">新增分配</div>
        <form className="form-grid" onSubmit={onSubmit}>
          <input className="input col-1" placeholder="#" value={form.id} onChange={e=> setForm(v=>({...v,id:e.target.value}))} required />
          <select className="select col-2" value={form.fund_id} onChange={e=> setForm(v=>({...v,fund_id:e.target.value}))} required>
            <option value="">选择基金</option>
            {funds.map(f=> <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <select className="select col-1" value={form.dist_type} onChange={e=> setForm(v=>({...v,dist_type:e.target.value}))}>
            <option>Return</option><option>Carry</option><option>Other</option>
          </select>
          <input className="input col-2" placeholder="总额" value={form.total} onChange={e=> setForm(v=>({...v,total:e.target.value}))} />
          <select className="select col-1" value={form.status} onChange={e=> setForm(v=>({...v,status:e.target.value}))}>
            <option>Draft</option><option>Posted</option>
          </select>
          <div className="col-6"><button className="btn primary" type="submit">保存</button></div>
        </form>
      </div>
    </div>
  )
}

function toInt(x){ const n = parseInt(x,10); return Number.isFinite(n)? n:0 }
function fmt(n){ return new Intl.NumberFormat().format(Number(n||0)) }

