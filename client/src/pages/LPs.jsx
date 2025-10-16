import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function LPs() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({ id:'', name:'', kyc:'Pending', commitment:'', side_letter:false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => api.lps.list().then(setRows).catch(e=> setError(String(e))).finally(()=> setLoading(false))
  useEffect(() => { load() }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    await api.lps.create({ ...form, commitment: toInt(form.commitment) })
    setForm({ id:'', name:'', kyc:'Pending', commitment:'', side_letter:false })
    load()
  }

  const onDelete = async (id) => {
    if (!confirm('确定要删除?')) return
    await api.lps.remove(id)
    load()
  }

  if (loading) return <div>加载中…</div>
  if (error) return <div>出错了：{error}</div>

  return (
    <div className="stack">
      <div className="space-between">
        <div className="section-title">LP管理</div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>名称</th><th>KYC</th><th>承诺金额</th><th>侧函</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.name}</td>
                <td>{r.kyc}</td>
                <td>{fmt(r.commitment)}</td>
                <td>{r.side_letter ? '是' : '否'}</td>
                <td><button className="btn danger" onClick={()=> onDelete(r.id)}>删除</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="sub">新增LP</div>
        <form className="form-grid" onSubmit={onSubmit}>
          <input className="input col-2" placeholder="ID" value={form.id} onChange={e=> setForm(v=>({...v,id:e.target.value}))} required />
          <input className="input col-3" placeholder="名称" value={form.name} onChange={e=> setForm(v=>({...v,name:e.target.value}))} required />
          <select className="select col-1" value={form.kyc} onChange={e=> setForm(v=>({...v,kyc:e.target.value}))}>
            <option>Approved</option><option>Pending</option><option>Rejected</option>
          </select>
          <input className="input col-2" placeholder="承诺金额" value={form.commitment} onChange={e=> setForm(v=>({...v,commitment:e.target.value}))} />
          <label className="col-2 row"><input type="checkbox" checked={form.side_letter} onChange={e=> setForm(v=>({...v,side_letter:e.target.checked}))}/><span>侧函</span></label>
          <div className="col-6"><button className="btn primary" type="submit">保存</button></div>
        </form>
      </div>
    </div>
  )
}

function toInt(x){ const n = parseInt(x,10); return Number.isFinite(n)? n:0 }
function fmt(n){ return new Intl.NumberFormat().format(Number(n||0)) }

