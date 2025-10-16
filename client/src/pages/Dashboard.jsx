import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.summary().then(setSummary).catch((e)=> setError(String(e))).finally(()=> setLoading(false))
  }, [])

  if (loading) return <div>加载中…</div>
  if (error) return <div>出错了：{error}</div>

  return (
    <div className="grid cols-3">
      <div className="card">
        <div className="muted">管理规模（AUM）</div>
        <div className="stat">{fmt(summary.total_aum)}</div>
      </div>
      <div className="card">
        <div className="muted">未提用（Undrawn）</div>
        <div className="stat">{fmt(summary.total_undrawn)}</div>
      </div>
      <div className="card">
        <div className="muted">LP承诺总额</div>
        <div className="stat">{fmt(summary.lp_commitment)}</div>
      </div>
      <div className="card" style={{ gridColumn: '1 / span 3' }}>
        <div className="space-between">
          <div className="section-title">项目管线</div>
          <a href="/deals" className="btn">查看全部</a>
        </div>
        <DealsMini />
      </div>
    </div>
  )
}

function DealsMini() {
  const [deals, setDeals] = useState([])
  useEffect(()=>{ api.deals.list().then(setDeals) },[])
  return (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>公司</th>
          <th>阶段</th>
          <th>负责人</th>
          <th>行业</th>
          <th>区域</th>
          <th>下一步</th>
        </tr>
      </thead>
      <tbody>
        {deals.slice(0,5).map(d=> (
          <tr key={d.id}>
            <td>{d.id}</td>
            <td>{d.company}</td>
            <td>{d.stage}</td>
            <td>{d.owner}</td>
            <td>{d.sector}</td>
            <td>{d.region}</td>
            <td>{d.next_step}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function fmt(n) {
  const num = Number(n||0)
  if (num >= 1_0000_0000) return (num/1_0000_0000).toFixed(2) + '亿'
  if (num >= 1_0000) return (num/1_0000).toFixed(2) + '万'
  return new Intl.NumberFormat().format(num)
}

