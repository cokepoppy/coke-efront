import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Valuations() {
  const [rows, setRows] = useState([])
  const [deals, setDeals] = useState([])
  const [form, setForm] = useState({ id:'', deal_id:'', as_of:'', method:'Market', nav:'', prepared_by:'' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [vs, ds] = await Promise.all([api.valuations.list(), api.deals.list()])
      setRows(vs); setDeals(ds)
    } catch (e) {
      setError(String(e))
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    await api.valuations.create({ ...form, nav: toInt(form.nav) })
    setForm({ id:'', deal_id:'', as_of:'', method:'Market', nav:'', prepared_by:'' })
    load()
  }

  const onDelete = async (id) => {
    if (!confirm('确定要删除?')) return
    await api.valuations.remove(id)
    load()
  }

  if (loading) return <div>加载中…</div>
  if (error) return <div>出错了：{error}</div>

  return (
    <div className="stack">
      <div className="space-between">
        <div className="section-title">估值</div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>项目</th><th>日期</th><th>方法</th><th>NAV</th><th>编制人</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.deal_company || r.deal_id}</td>
                <td>{r.as_of}</td>
                <td>{r.method}</td>
                <td>{fmt(r.nav)}</td>
                <td>{r.prepared_by}</td>
                <td><button className="btn danger" onClick={()=> onDelete(r.id)}>删除</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="sub">新增估值</div>
        <form className="form-grid" onSubmit={onSubmit}>
          <input className="input col-2" placeholder="ID" value={form.id} onChange={e=> setForm(v=>({...v,id:e.target.value}))} required />
          <select className="select col-2" value={form.deal_id} onChange={e=> setForm(v=>({...v,deal_id:e.target.value}))} required>
            <option value="">选择项目</option>
            {deals.map(d=> <option key={d.id} value={d.id}>{d.company}</option>)}
          </select>
          <input className="input col-2" type="date" value={form.as_of} onChange={e=> setForm(v=>({...v,as_of:e.target.value}))} />
          <input className="input col-2" placeholder="方法" value={form.method} onChange={e=> setForm(v=>({...v,method:e.target.value}))} />
          <input className="input col-2" placeholder="NAV" value={form.nav} onChange={e=> setForm(v=>({...v,nav:e.target.value}))} />
          <input className="input col-2" placeholder="编制人" value={form.prepared_by} onChange={e=> setForm(v=>({...v,prepared_by:e.target.value}))} />
          <div className="col-6"><button className="btn primary" type="submit">保存</button></div>
        </form>
      </div>
    </div>
  )
}

function toInt(x){ const n = parseInt(x,10); return Number.isFinite(n)? n:0 }
function fmt(n){ return new Intl.NumberFormat().format(Number(n||0)) }

