import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Deals() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({ id:'', company:'', stage:'DD', owner:'', sector:'', region:'', next_step:'' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => api.deals.list().then(setRows).catch(e=> setError(String(e))).finally(()=> setLoading(false))
  useEffect(() => { load() }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    await api.deals.create(form)
    setForm({ id:'', company:'', stage:'DD', owner:'', sector:'', region:'', next_step:'' })
    load()
  }

  const onDelete = async (id) => {
    if (!confirm('确定要删除?')) return
    await api.deals.remove(id)
    load()
  }

  if (loading) return <div>加载中…</div>
  if (error) return <div>出错了：{error}</div>

  return (
    <div className="stack">
      <div className="space-between">
        <div className="section-title">项目管线</div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>公司</th><th>阶段</th><th>负责人</th><th>行业</th><th>区域</th><th>下一步</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.company}</td>
                <td>{r.stage}</td>
                <td>{r.owner}</td>
                <td>{r.sector}</td>
                <td>{r.region}</td>
                <td>{r.next_step}</td>
                <td><button className="btn danger" onClick={()=> onDelete(r.id)}>删除</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="sub">新增项目</div>
        <form className="form-grid" onSubmit={onSubmit}>
          <input className="input col-2" placeholder="ID" value={form.id} onChange={e=> setForm(v=>({...v,id:e.target.value}))} required />
          <input className="input col-3" placeholder="公司" value={form.company} onChange={e=> setForm(v=>({...v,company:e.target.value}))} required />
          <input className="input col-1" placeholder="阶段" value={form.stage} onChange={e=> setForm(v=>({...v,stage:e.target.value}))} />
          <input className="input col-2" placeholder="负责人" value={form.owner} onChange={e=> setForm(v=>({...v,owner:e.target.value}))} />
          <input className="input col-2" placeholder="行业" value={form.sector} onChange={e=> setForm(v=>({...v,sector:e.target.value}))} />
          <input className="input col-1" placeholder="区域" value={form.region} onChange={e=> setForm(v=>({...v,region:e.target.value}))} />
          <input className="input col-6" placeholder="下一步" value={form.next_step} onChange={e=> setForm(v=>({...v,next_step:e.target.value}))} />
          <div className="col-6"><button className="btn primary" type="submit">保存</button></div>
        </form>
      </div>
    </div>
  )
}

