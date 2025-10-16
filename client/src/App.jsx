import React, { useMemo, useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Filter, FileText, Download, Users, Building2, PiggyBank, TrendingUp, BarChart3, ClipboardList, Wallet, CheckCircle2, Shield, Globe, Settings2, Search, Bell, KeySquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from '@/components/ui/drawer'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import { api } from '@/api'
import { Pagination } from '@/components/ui/pagination'

// Mock data to match the reference layout
const FUNDS = [
  { id: 'F-2022-1', name: 'CM Sec PE Fund I', currency: 'USD', vintage: 2022, aum: 300_000_000, undrawn: 120_000_000, status: 'Active' },
  { id: 'F-2024-1', name: 'Growth Opportunities II', currency: 'CNY', vintage: 2024, aum: 2_100_000_000, undrawn: 800_000_000, status: 'Fundraising' },
]

const PIPELINE = [
  { id: 'D-0192', company: 'Alpha Robotics', stage: 'DD', owner: 'Ivy', sector: 'Robotics', region: 'CN', next: 'Site visit 10/21' },
  { id: 'D-0203', company: 'Neptune SaaS', stage: 'IC', owner: 'Leo', sector: 'Software', region: 'US', next: 'IC pack finalize' },
  { id: 'D-0210', company: 'Cedar Biotech', stage: 'LOI', owner: 'Ming', sector: 'Healthcare', region: 'CN', next: 'LOI countersign' },
]

const LPS = [
  { id: 'LP-001', name: 'Phoenix Insurance', kyc: 'Approved', commitment: 80_000_000, sideLetter: true },
  { id: 'LP-002', name: 'EverSpring University Endowment', kyc: 'Pending', commitment: 25_000_000, sideLetter: false },
  { id: 'LP-003', name: 'Harbor Family Office', kyc: 'Approved', commitment: 10_000_000, sideLetter: false },
]

const VALUATIONS = [
  { id: 'V-0008', deal: 'Alpha Robotics', asOf: '2025-09-30', method: 'Market', nav: 51_200_000, preparedBy: 'Ivy' },
  { id: 'V-0009', deal: 'Neptune SaaS', asOf: '2025-09-30', method: 'DCF', nav: 73_400_000, preparedBy: 'Leo' },
]

const currency = (n, ccy = 'USD') => new Intl.NumberFormat(undefined, { style: 'currency', currency: ccy, maximumFractionDigits: 0 }).format(n)

const Stat = ({ label, value, icon: Icon }) => (
  <Card className="rounded-2xl shadow-sm">
    <CardHeader className="pb-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="w-4 h-4" /> {label}</div>
      <CardTitle className="text-2xl mt-1">{value}</CardTitle>
    </CardHeader>
  </Card>
)

const SectionHeader = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
    <div>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
    <div className="flex items-center gap-2">{actions}</div>
  </div>
)

function FundsOverview() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState({ total_aum: 0, total_undrawn: 0 })
  const [funds, setFunds] = useState([])
  const [deals, setDeals] = useState([])
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ id:'', name:'', currency:'USD', vintage:'', aum:'', undrawn:'', status:'Active' })

  const load = async () => {
    try {
      setLoading(true)
      const [s, fs, ds] = await Promise.all([api.summary(), api.funds.list(), api.deals.list()])
      setSummary(s || { total_aum: 0, total_undrawn: 0 })
      setFunds(fs || [])
      setDeals(ds || [])
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const totals = useMemo(() => ({
    aum: Number(summary.total_aum || 0),
    undrawn: Number(summary.total_undrawn || 0)
  }), [summary])

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Funds Overview"
        subtitle="AUM、未调用承诺、状态与近期任务"
        actions={<>
          <Button variant="outline"><Filter className="w-4 h-4 mr-2"/>Filters</Button>
          <Button onClick={()=> setCreateOpen(true)}><Plus className="w-4 h-4 mr-2"/>New Fund</Button>
        </>}
      />

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="docs">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_,i)=>(<Skeleton key={i} className="h-24 rounded-2xl"/>))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Stat label="Total AUM" value={currency(totals.aum, 'USD')} icon={PiggyBank} />
              <Stat label="Undrawn Capital" value={currency(totals.undrawn, 'USD')} icon={Wallet} />
              <Stat label="Active Funds" value={String(funds.filter(f=>String(f.status).toLowerCase()!=="closed").length)} icon={TrendingUp} />
              <Stat label="Tasks Due (7d)" value={'5'} icon={ClipboardList} />
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Card className="rounded-2xl hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>Funds</CardTitle>
                <CardDescription>基础台账</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(loading ? FUNDS : funds).map(f => (
                    <div key={f.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:bg-gray-50">
                      <div>
                        <div className="font-medium">{f.name}</div>
                        <div className="text-xs text-muted-foreground">{f.id} · {f.currency} · {f.vintage}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm">AUM {currency(f.aum, f.currency)}</div>
                        <div className="text-xs text-muted-foreground">Undrawn {currency(f.undrawn, f.currency)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>Pipeline</CardTitle>
                <CardDescription>线索/意向/尽调/IC</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(loading ? PIPELINE : deals).map(d => (
                    <div key={d.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:bg-gray-50">
                      <div>
                        <div className="font-medium">{d.company}</div>
                        <div className="text-xs text-muted-foreground">{d.id} · {d.sector} · {d.region}</div>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="mr-2">{d.stage}</Badge>
                        <span className="text-xs text-muted-foreground">{d.next_step || d.next}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
        </TabsContent>

        <TabsContent value="activity">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>审批、调用、估值等关键事件</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-green-500"></span> 调用 101 已发布 · F-2022-1 · 6.5M</li>
                <li className="flex items-start gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-blue-500"></span> 估值 V-0009 DCF 更新 · Neptune SaaS</li>
                <li className="flex items-start gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-amber-500"></span> 权限矩阵调整 · 审批中</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docs">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>报告模板、估值说明、监管报送</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border p-3 text-sm text-muted-foreground">占位：文档列表与上传入口。</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Fund</DialogTitle>
            <DialogDescription>创建基金台账</DialogDescription>
          </DialogHeader>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>ID</Label><Input value={form.id} onChange={e=> setForm(f=>({...f, id:e.target.value}))} placeholder="F-2025-1"/></div>
            <div><Label>Name</Label><Input value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} placeholder="Fund name"/></div>
            <div><Label>Currency</Label>
              <Select value={form.currency} onValueChange={v=> setForm(f=>({...f, currency:v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="CNY">CNY</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Vintage</Label><Input type="number" value={form.vintage} onChange={e=> setForm(f=>({...f, vintage:e.target.value}))} placeholder="2025"/></div>
            <div><Label>AUM</Label><Input type="number" value={form.aum} onChange={e=> setForm(f=>({...f, aum:e.target.value}))} placeholder="0"/></div>
            <div><Label>Undrawn</Label><Input type="number" value={form.undrawn} onChange={e=> setForm(f=>({...f, undrawn:e.target.value}))} placeholder="0"/></div>
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v=> setForm(f=>({...f, status:v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Fundraising">Fundraising</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=> setCreateOpen(false)}>Cancel</Button>
            <Button onClick={async()=>{
              if (!form.id || !form.name || !form.currency) return;
              await api.funds.create({
                id: form.id,
                name: form.name,
                currency: form.currency,
                vintage: Number(form.vintage||0),
                aum: Number(form.aum||0),
                undrawn: Number(form.undrawn||0),
                status: form.status,
              });
              setCreateOpen(false); setForm({ id:'', name:'', currency:'USD', vintage:'', aum:'', undrawn:'', status:'Active' });
              await load();
            }}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function LPsAndCommitments({ routeLpId }) {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rows, setRows] = useState([])
  const [view, setView] = useState('list')
  const navigate = useNavigate()
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [openFilter, setOpenFilter] = useState(false)
  const [filterKyc, setFilterKyc] = useState('all')
  const [filterSL, setFilterSL] = useState('all')
  const [selected, setSelected] = useState(new Set())
  const [editOpen, setEditOpen] = useState(false)
  const [editLP, setEditLP] = useState(null)
  const [commitMin, setCommitMin] = useState('')
  const [commitMax, setCommitMax] = useState('')
  const [detailLP, setDetailLP] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ id:'', name:'', kyc:'Pending', commitment:'', side_letter:0 })
  const { success, error: toastError } = useToast()
  const [allocs, setAllocs] = useState({}) // { [lpId]: [{ fund_id, amount }] }
  const [funds, setFunds] = useState([])
  const [calls, setCalls] = useState([])
  const [dists, setDists] = useState([])
  // persist simple filter prefs (server-side)
  useEffect(()=>{
    api.prefs.get('lps_filters').then(v=>{
      if (!v) return; setFilterKyc(v.filterKyc ?? 'all'); setFilterSL(v.filterSL ?? 'all'); setCommitMin(v.commitMin ?? ''); setCommitMax(v.commitMax ?? ''); setPageSize(v.pageSize ?? 8)
    }).catch(()=>{})
  },[])
  useEffect(()=>{
    api.prefs.set('lps_filters', { filterKyc, filterSL, commitMin, commitMax, pageSize }).catch(()=>{})
  }, [filterKyc, filterSL, commitMin, commitMax, pageSize])
  useEffect(()=>{
    let mounted = true
    Promise.all([api.lps.list(), api.funds.list(), api.calls.list().catch(()=>[]), api.dists.list().catch(()=>[])])
      .then(([lps, fs, cs, ds])=>{ if (!mounted) return; setRows(lps||[]); setFunds(fs||[]); setCalls(cs||[]); setDists(ds||[]) })
      .catch(e=> setError(String(e)))
      .finally(()=> setLoading(false))
    return ()=>{ mounted = false }
  },[])
  // When route carries lp id, prefer detail view and preselect
  useEffect(()=>{
    if (!routeLpId) return
    setView('detail')
    const found = rows.find(r => String(r.id) === String(routeLpId))
    if (found) setDetailLP(found)
  }, [routeLpId, rows])
  // Load LP commitments when entering detail view
  useEffect(()=>{
    const run = async()=>{
      try {
        if (view !== 'detail' || !detailLP) return
        const list = await api.lpCommit.list(detailLP.id)
        setAllocs(a => ({ ...a, [detailLP.id]: list }))
      } catch(e){}
    }
    run()
  }, [view, detailLP?.id])
  const filtered = rows
    .filter(lp => [lp.name, lp.id, lp.kyc].some(x => String(x).toLowerCase().includes(q.toLowerCase())))
    .filter(lp => filterKyc==='all' ? true : String(lp.kyc)===filterKyc)
    .filter(lp => filterSL==='all' ? true : (filterSL==='yes' ? ((lp.side_letter ?? lp.sideLetter) ? true : false) : !((lp.side_letter ?? lp.sideLetter))))
    .filter(lp => commitMin==='' ? true : Number(lp.commitment||0) >= Number(commitMin))
    .filter(lp => commitMax==='' ? true : Number(lp.commitment||0) <= Number(commitMax))
  const list = [...filtered].sort((a,b)=>{
    const dir = sortDir === 'asc' ? 1 : -1
    if (sortKey === 'commitment') return (Number(a.commitment)-Number(b.commitment))*dir
    const va = String(a[sortKey]||'').toLowerCase()
    const vb = String(b[sortKey]||'').toLowerCase()
    return va<vb?-1*dir:va>vb?1*dir:0
  })
  const pages = Math.max(1, Math.ceil(list.length / pageSize))
  const paged = list.slice((page-1)*pageSize, page*pageSize)
  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d=> d==='asc'?'desc':'asc'); else { setSortKey(key); setSortDir('asc') }
  }
  return (
    <div className="space-y-4">
      {view === 'list' ? (
        <SectionHeader
          title="LPs"
          subtitle="KYC、承诺与侧信"
          actions={
            <div className="flex gap-2 items-center">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground"/>
                <Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="搜索 LP / 编号…" className="pl-8 w-64"/>
              </div>
              <Drawer open={openFilter} onOpenChange={setOpenFilter}>
                <DrawerTrigger asChild>
                  <Button variant="outline"><Filter className="w-4 h-4 mr-2"/>Filters</Button>
                </DrawerTrigger>
                <DrawerContent>
                  <DrawerHeader>
                    <DrawerTitle>LP Filters</DrawerTitle>
                    <DrawerDescription>按条件筛选 LP</DrawerDescription>
                  </DrawerHeader>
                  <div className="grid sm:grid-cols-2 gap-3 p-3">
                    <div>
                      <Label>KYC</Label>
                      <Select value={filterKyc} onValueChange={setFilterKyc}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="Approved">Approved</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Side Letter</Label>
                      <Select value={filterSL} onValueChange={setFilterSL}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="yes">Yes</SelectItem>
                          <SelectItem value="no">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Commitment Min</Label>
                      <Input type="number" value={commitMin} onChange={e=> setCommitMin(e.target.value)} placeholder=">=" />
                    </div>
                    <div>
                      <Label>Commitment Max</Label>
                      <Input type="number" value={commitMax} onChange={e=> setCommitMax(e.target.value)} placeholder="<=" />
                    </div>
                  </div>
                  <DrawerFooter>
                    <Button variant="outline" onClick={()=>{ setFilterKyc('all'); setFilterSL('all'); setCommitMin(''); setCommitMax('') }}>Reset</Button>
                    <Button onClick={()=> setOpenFilter(false)}>Apply</Button>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
              <Button variant="outline" onClick={()=> setCreateOpen(true)}><Plus className="w-4 h-4 mr-2"/>New</Button>
              <Button variant="outline" onClick={()=>{
                const data = (selected.size>0? filtered.filter(lp=> selected.has(lp.id)) : filtered)
                if (data.length===0) return
                const rows = data.map(lp => ({ id: lp.id, name: lp.name, kyc: lp.kyc, commitment: lp.commitment, sideLetter: (lp.side_letter ?? lp.sideLetter)?'Yes':'No' }))
                const header = Object.keys(rows[0]||{ id:'', name:'', kyc:'', commitment:'', sideLetter:'' })
                const csv = [header.join(','), ...rows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n')
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lps.csv'; a.click(); URL.revokeObjectURL(a.href)
              }}><Download className="w-4 h-4 mr-2"/>Export</Button>
              <Button variant="outline" onClick={async()=>{
                const ids = Array.from(selected)
                if (ids.length===0) return
                try {
                  await Promise.all(ids.map(id=> api.lps.update(id, { kyc: 'Approved' })))
                  const data = await api.lps.list(); setRows(data||[]); success('KYC approved')
                } catch(e) { toastError(String(e)) }
              }}>Approve KYC</Button>
              <Button variant="outline" onClick={async()=>{
                const ids = Array.from(selected); if (ids.length===0) return
                try {
                  await Promise.all(ids.map(id=> {
                    const lp = rows.find(r=> r.id===id)
                    const next = (lp?.side_letter ?? lp?.sideLetter)? 0 : 1
                    return api.lps.update(id, { side_letter: next })
                  }))
                  const data = await api.lps.list(); setRows(data||[]); success('Side Letter toggled')
                } catch(e) { toastError(String(e)) }
              }}>Toggle Side</Button>
              <Button variant="outline" onClick={async()=>{
                const ids = Array.from(selected); if (ids.length===0) return
                if (!confirm(`删除选中 ${ids.length} 个 LP?`)) return
                try { await Promise.all(ids.map(id=> api.lps.remove(id))); const data=await api.lps.list(); setRows(data||[]); setSelected(new Set()); success('Deleted') } catch(e){ toastError(String(e)) }
              }}>Delete</Button>
            </div>
          }
        />
      ) : (
        <SectionHeader
          title={`LP: ${detailLP?.name || ''}`}
          subtitle={detailLP?.id}
          actions={
            <div className="flex gap-2 items-center">
              <Button variant="outline" onClick={()=> { if (routeLpId) navigate('/'); else setView('list') }}>返回列表</Button>
              <Button variant="outline" onClick={()=>{ if (!detailLP) return; setEditLP(detailLP); setEditOpen(true) }}>编辑</Button>
              <Button variant="outline" onClick={()=>{ if (!detailLP) return; success('Invite sent') }}>邀请 Portal</Button>
            </div>
          }
        />
      )}
      {view === 'list' && (
      <Card className="rounded-2xl">
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-500">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2"><input type="checkbox" onChange={(e)=>{
                    if (e.target.checked) setSelected(new Set(filtered.map(x=> x.id)))
                    else setSelected(new Set())
                  }} /></th>
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('name')}>LP {sortKey==='name' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('kyc')}>KYC {sortKey==='kyc' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-right py-2 cursor-pointer select-none" onClick={()=>toggleSort('commitment')}>Commitment {sortKey==='commitment' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-left py-2">Side Letter</th>
                  <th className="text-right py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(loading ? LPS : paged).map(lp => (
                  <tr key={lp.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="py-2"><input type="checkbox" checked={selected.has(lp.id)} onChange={(e)=>{ const s=new Set(selected); if(e.target.checked) s.add(lp.id); else s.delete(lp.id); setSelected(s) }} /></td>
                <td className="py-2 cursor-pointer" onClick={()=>{ setDetailLP(lp); navigate(`/lps/${encodeURIComponent(lp.id)}`) }}>
                  <div className="font-medium">{lp.name}</div>
                  <div className="text-xs text-muted-foreground">{lp.id}</div>
                </td>
                    <td className="py-2"><Badge variant={lp.kyc==='Approved'?'success':'warning'}>{lp.kyc}</Badge></td>
                    <td className="py-2 text-right">{currency(lp.commitment, 'USD')}</td>
                    <td className="py-2">{(lp.side_letter ?? lp.sideLetter)? <Badge>Yes</Badge> : <Badge variant="secondary">No</Badge>}</td>
                    <td className="py-2 text-right space-x-2">
                      {!loading && <Button variant="outline" onClick={()=>{ setEditLP(lp); setEditOpen(true) }}>Edit</Button>}
                      {!loading && <Button variant="outline" onClick={async()=>{
                        if (!confirm('删除该 LP?')) return;
                        await api.lps.remove(lp.id); const data = await api.lps.list(); setRows(data||[])
                      }}>Delete</Button>}
                    </td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-4 text-center text-sm text-muted-foreground">无匹配结果</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length>0 && (
            <div className="mt-3">
              <Pagination
                total={filtered.length}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(n)=>{ setPage(1); setPageSize(n) }}
              />
            </div>
          )}
          {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
        </CardContent>
      </Card>
      )}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit LP</DialogTitle>
            <DialogDescription>修改 LP 信息</DialogDescription>
          </DialogHeader>
          {editLP && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label>ID</Label><Input value={editLP.id} disabled /></div>
              <div><Label>Name</Label><Input value={editLP.name} onChange={e=> setEditLP({ ...editLP, name: e.target.value })} /></div>
              <div><Label>KYC</Label>
                <Select value={editLP.kyc} onValueChange={v=> setEditLP({ ...editLP, kyc: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Commitment</Label><Input type="number" value={editLP.commitment||''} onChange={e=> setEditLP({ ...editLP, commitment: e.target.value })} /></div>
              <div className="flex items-center gap-2"><input id="sl" type="checkbox" checked={(editLP.side_letter ?? editLP.sideLetter)?true:false} onChange={e=> setEditLP({ ...editLP, side_letter: e.target.checked?1:0 })} /><Label htmlFor="sl">Side Letter</Label></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={()=> setEditOpen(false)}>Cancel</Button>
            <Button onClick={async()=>{
              if (!editLP) return;
              await api.lps.update(editLP.id, {
                name: editLP.name,
                kyc: editLP.kyc,
                commitment: Number(editLP.commitment||0),
                side_letter: (editLP.side_letter ?? editLP.sideLetter)?1:0
              });
              setEditOpen(false); const data = await api.lps.list(); setRows(data||[])
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail View (no modal) */}
      {view === 'detail' && detailLP && (
        <div className="rounded-2xl border p-3 text-sm">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="commit">Commitments</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="docs">Documents</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="contacts">Contacts</TabsTrigger>
              <TabsTrigger value="banking">Banking</TabsTrigger>
              <TabsTrigger value="terms">Terms</TabsTrigger>
              <TabsTrigger value="kyc">KYC</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <div className="grid sm:grid-cols-2 gap-3">
                <div><div className="text-xs text-muted-foreground">ID</div><div className="font-medium">{detailLP.id}</div></div>
                <div><div className="text-xs text-muted-foreground">Name</div><div className="font-medium">{detailLP.name}</div></div>
                <div><div className="text-xs text-muted-foreground">KYC</div><div className="font-medium">{detailLP.kyc}</div></div>
                <div><div className="text-xs text-muted-foreground">Commitment</div><div className="font-medium">{currency(detailLP.commitment, 'USD')}</div></div>
                <div><div className="text-xs text-muted-foreground">Side Letter</div><div className="font-medium">{(detailLP.side_letter ?? detailLP.sideLetter)? 'Yes':'No'}</div></div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" onClick={async()=>{ try { await api.lps.update(detailLP.id,{ kyc: detailLP.kyc==='Approved'?'Pending':'Approved' }); const data=await api.lps.list(); setRows(data||[]); setDetailLP(r=> ({...r, kyc: r.kyc==='Approved'?'Pending':'Approved'})); success('KYC updated') } catch(e){ toastError(String(e)) } }}>Toggle KYC</Button>
                <Button variant="outline" onClick={async()=>{ try { const next = (detailLP.side_letter ?? detailLP.sideLetter)?0:1; await api.lps.update(detailLP.id,{ side_letter: next }); const data=await api.lps.list(); setRows(data||[]); setDetailLP(r=> ({...r, side_letter: next})); success('Side Letter updated') } catch(e){ toastError(String(e)) } }}>Toggle Side</Button>
                <Button variant="outline" onClick={()=>{ setEditLP(detailLP); setEditOpen(true) }}>Edit</Button>
                <Button variant="outline" onClick={()=>{ success('Invite sent') }}>Invite Portal</Button>
              </div>
            </TabsContent>

            <TabsContent value="commit">
              <div className="rounded-xl border p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs text-muted-foreground">按基金分配承诺</div>
                  <Button variant="outline" onClick={()=>{
                    const rows = (allocs[detailLP.id]||[]).map(r=>({ fund_id:r.fund_id, amount:r.amount }))
                    const header=['fund_id','amount'];
                    const csv=[header.join(','), ...rows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n');
                    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`${detailLP.id}_commitments.csv`; a.click(); URL.revokeObjectURL(a.href);
                  }}>Export</Button>
                </div>
                <div className="space-y-2">
                  {(allocs[detailLP.id] || []).map((a,idx)=> (
                    <div key={idx} className="grid grid-cols-5 gap-2 items-center">
                      <div className="col-span-2">
                        <Select value={a.fund_id} onValueChange={(v)=>{
                          const next = [...(allocs[detailLP.id]||[])]; next[idx] = { ...next[idx], fund_id: v }; setAllocs({ ...allocs, [detailLP.id]: next })
                        }}>
                          <SelectTrigger><SelectValue placeholder="选择基金"/></SelectTrigger>
                          <SelectContent>
                            {funds.map(f=> <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2"><Input type="number" value={a.amount} onChange={(e)=>{
                        const next = [...(allocs[detailLP.id]||[])]; next[idx] = { ...next[idx], amount: e.target.value }; setAllocs({ ...allocs, [detailLP.id]: next })
                      }} placeholder="Amount"/></div>
                      <div className="text-right space-x-2">
                        <Button variant="outline" onClick={async()=>{
                          const row = (allocs[detailLP.id]||[])[idx];
                          if (!row.fund_id) return;
                          await api.lpCommit.upsert(detailLP.id, row.fund_id, Number(row.amount||0));
                          const fresh = await api.lpCommit.list(detailLP.id);
                          setAllocs({ ...allocs, [detailLP.id]: fresh });
                          success('Saved');
                        }}>Save</Button>
                        <Button variant="outline" onClick={async()=>{
                          const row = (allocs[detailLP.id]||[])[idx];
                          if (!row.fund_id) return;
                          await api.lpCommit.remove(detailLP.id, row.fund_id);
                          const fresh = await api.lpCommit.list(detailLP.id);
                          setAllocs({ ...allocs, [detailLP.id]: fresh });
                          success('Removed');
                        }}>Remove</Button>
                      </div>
                    </div>
                  ))}
                  <div className="text-right"><Button variant="outline" onClick={async()=>{
                    const used = new Set((allocs[detailLP.id]||[]).map(x=> x.fund_id));
                    const candidate = (funds.find(f=> !used.has(f.id))||{}).id || '';
                    const next = [...(allocs[detailLP.id]||[]), { fund_id: candidate, amount: '' }];
                    setAllocs({ ...allocs, [detailLP.id]: next })
                  }}>Add Fund</Button></div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="activity">
              <div className="grid sm:grid-cols-2 gap-3">
                <Card className="rounded-xl">
                  <CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>Capital Calls</CardTitle><CardDescription>最近</CardDescription></div><Button variant="outline" onClick={()=>{
                    const header=['id','fund_id','total'];
                    const rows=(calls||[]).slice(0,5).map(c=>({ id:c.id, fund_id:c.fund_id, total:c.total }))
                    const csv=[header.join(','), ...rows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n');
                    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`${detailLP.id}_recent_calls.csv`; a.click(); URL.revokeObjectURL(a.href);
                  }}>Export</Button></CardHeader>
                  <CardContent>
                    <div className="space-y-1 text-xs">
                      {(calls||[]).slice(0,5).map(c=> (
                        <div key={c.id} className="flex justify-between border rounded-md px-2 py-1">
                          <div>{c.id} · {c.fund_id}</div>
                          <div>{currency(c.total,'USD')}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card className="rounded-xl">
                  <CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>Distributions</CardTitle><CardDescription>最近</CardDescription></div><Button variant="outline" onClick={()=>{
                    const header=['id','fund_id','total'];
                    const rows=(dists||[]).slice(0,5).map(d=>({ id:d.id, fund_id:d.fund_id, total:d.total }))
                    const csv=[header.join(','), ...rows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n');
                    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`${detailLP.id}_recent_dists.csv`; a.click(); URL.revokeObjectURL(a.href);
                  }}>Export</Button></CardHeader>
                  <CardContent>
                    <div className="space-y-1 text-xs">
                      {(dists||[]).slice(0,5).map(d=> (
                        <div key={d.id} className="flex justify-between border rounded-md px-2 py-1">
                          <div>{d.id} · {d.fund_id}</div>
                          <div>{currency(d.total,'USD')}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="docs">
              <LPDocs lp={detailLP} />
            </TabsContent>

            <TabsContent value="notes">
              <div className="space-y-2">
                <Textarea placeholder="添加备注…" rows={3} />
                <div className="text-right"><Button variant="outline" onClick={()=> success('Note saved')}>Save Note</Button></div>
              </div>
            </TabsContent>

            <TabsContent value="contacts">
              <LPContacts lp={detailLP} />
            </TabsContent>

            <TabsContent value="banking">
              <LPBanks lp={detailLP} />
            </TabsContent>

            <TabsContent value="terms">
              <LPTerms lp={detailLP} />
            </TabsContent>

            <TabsContent value="kyc">
              <LPKyc lp={detailLP} />
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Create LP */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New LP</DialogTitle>
            <DialogDescription>创建新的 LP</DialogDescription>
          </DialogHeader>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>ID</Label><Input value={createForm.id} onChange={e=> setCreateForm(f=> ({...f, id:e.target.value}))} placeholder="LP-004"/></div>
            <div><Label>Name</Label><Input value={createForm.name} onChange={e=> setCreateForm(f=> ({...f, name:e.target.value}))} placeholder="LP Name"/></div>
            <div><Label>KYC</Label>
              <Select value={createForm.kyc} onValueChange={v=> setCreateForm(f=> ({...f, kyc:v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Commitment</Label><Input type="number" value={createForm.commitment} onChange={e=> setCreateForm(f=> ({...f, commitment:e.target.value}))} placeholder="0"/></div>
            <div className="flex items-center gap-2 sm:col-span-2"><input id="nsl" type="checkbox" checked={!!createForm.side_letter} onChange={e=> setCreateForm(f=> ({...f, side_letter: e.target.checked?1:0}))} /><Label htmlFor="nsl">Side Letter</Label></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=> setCreateOpen(false)}>Cancel</Button>
            <Button onClick={async()=>{ try { if (!createForm.id || !createForm.name) return; await api.lps.create({ id:createForm.id, name:createForm.name, kyc:createForm.kyc, commitment:Number(createForm.commitment||0), side_letter:createForm.side_letter?1:0 }); setCreateOpen(false); setCreateForm({ id:'', name:'', kyc:'Pending', commitment:'', side_letter:0 }); const data=await api.lps.list(); setRows(data||[]); success('LP created') } catch(e){ toastError(String(e)) } }}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function LPDocs({ lp }) {
  const [list, setList] = useState([])
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  useEffect(()=>{ if (lp) apiGet() }, [lp?.id])
  const apiGet = async()=>{ const rows = await apiGetDocs(lp.id); setList(rows||[]) }
  const apiGetDocs = (id) => apiGetDocs.cache?.[id] ?? (apiGetDocs.cache = apiGetDocs.cache||{}, apiGetDocs.cache[id]=api.lps?.docs?.list?.(id)||api.lps_docs_list?.(id))
  // fallback safe
  return (
    <div className="rounded-xl border p-3 space-y-2">
      <div className="flex gap-2">
        <Input placeholder="File name" value={name} onChange={e=> setName(e.target.value)} className="w-64"/>
        <Input placeholder="URL (optional)" value={url} onChange={e=> setUrl(e.target.value)} className="flex-1"/>
        <Button variant="outline" onClick={async()=>{ if (!name) return; await api.lps.docs.add(lp.id, { file_name: name, url: url||null }); setName(''); setUrl(''); const rows=await api.lps.docs.list(lp.id); setList(rows||[]) }}>Upload</Button>
      </div>
      <table className="w-full text-sm">
        <thead className="text-gray-500"><tr className="border-b border-gray-200"><th className="text-left py-2">Name</th><th className="text-left py-2">Link</th><th className="text-right py-2">Actions</th></tr></thead>
        <tbody>
          {(list||[]).map(d=> (
            <tr key={d.id} className="border-b border-gray-100 last:border-0">
              <td className="py-2">{d.file_name}</td>
              <td className="py-2">{d.url? <a href={d.url} target="_blank" rel="noreferrer" className="underline">Open</a> : <span className="text-muted-foreground">n/a</span>}</td>
              <td className="py-2 text-right"><Button variant="outline" onClick={async()=>{ await api.lps.docs.remove(lp.id, d.id); const rows=await api.lps.docs.list(lp.id); setList(rows||[]) }}>Delete</Button></td>
            </tr>
          ))}
          {(!list || list.length===0) && (<tr><td colSpan={3} className="py-4 text-center text-sm text-muted-foreground">No documents</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}

function LPContacts({ lp }) {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ name:'', email:'', phone:'', role:'', notes:'' })
  useEffect(()=>{ if (lp) api.lps.contacts.list(lp.id).then(setList) }, [lp?.id])
  return (
    <div className="rounded-xl border p-3 space-y-2">
      <div className="grid sm:grid-cols-5 gap-2">
        <Input placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <Input placeholder="Email" value={form.email} onChange={e=> setForm(f=>({...f, email:e.target.value}))} />
        <Input placeholder="Phone" value={form.phone} onChange={e=> setForm(f=>({...f, phone:e.target.value}))} />
        <Input placeholder="Role" value={form.role} onChange={e=> setForm(f=>({...f, role:e.target.value}))} />
        <div className="text-right"><Button variant="outline" onClick={async()=>{ if(!form.name) return; await api.lps.contacts.add(lp.id, form); setForm({ name:'', email:'', phone:'', role:'', notes:'' }); const rows=await api.lps.contacts.list(lp.id); setList(rows||[]) }}>Add</Button></div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-gray-500"><tr className="border-b border-gray-200"><th className="text-left py-2">Name</th><th className="text-left py-2">Email</th><th className="text-left py-2">Phone</th><th className="text-left py-2">Role</th><th className="text-right py-2">Actions</th></tr></thead>
        <tbody>
          {(list||[]).map(c=> (
            <tr key={c.id} className="border-b border-gray-100 last:border-0">
              <td className="py-2">{c.name}</td>
              <td className="py-2">{c.email||'-'}</td>
              <td className="py-2">{c.phone||'-'}</td>
              <td className="py-2">{c.role||'-'}</td>
              <td className="py-2 text-right"><Button variant="outline" onClick={async()=>{ await api.lps.contacts.remove(lp.id, c.id); const rows=await api.lps.contacts.list(lp.id); setList(rows||[]) }}>Delete</Button></td>
            </tr>
          ))}
          {(!list || list.length===0) && (<tr><td colSpan={5} className="py-4 text-center text-sm text-muted-foreground">No contacts</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}

function LPBanks({ lp }) {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ bank_name:'', account_no:'', currency:'USD' })
  useEffect(()=>{ if (lp) api.lps.banks.list(lp.id).then(setList).catch(()=>{}) }, [lp?.id])
  return (
    <div className="rounded-xl border p-3 space-y-2">
      <div className="grid sm:grid-cols-5 gap-2">
        <Input placeholder="Bank name" value={form.bank_name} onChange={e=> setForm(f=>({...f, bank_name:e.target.value}))} />
        <Input placeholder="Account #" value={form.account_no} onChange={e=> setForm(f=>({...f, account_no:e.target.value}))} />
        <Select value={form.currency} onValueChange={v=> setForm(f=>({...f, currency:v}))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {['USD','CNY','EUR','HKD'].map(c=> <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="sm:col-span-2 text-right"><Button variant="outline" onClick={async()=>{ if(!form.bank_name) return; await api.lps.banks.add(lp.id, form); setForm({ bank_name:'', account_no:'', currency:'USD' }); const rows=await api.lps.banks.list(lp.id); setList(rows||[]) }}>Add</Button></div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-gray-500"><tr className="border-b border-gray-200"><th className="text-left py-2">Bank</th><th className="text-left py-2">Account</th><th className="text-left py-2">Currency</th><th className="text-right py-2">Actions</th></tr></thead>
        <tbody>
          {(list||[]).map(b=> (
            <tr key={b.id} className="border-b border-gray-100 last:border-0">
              <td className="py-2">{b.bank_name||'-'}</td>
              <td className="py-2">{b.account_no||'-'}</td>
              <td className="py-2">{b.currency||'-'}</td>
              <td className="py-2 text-right"><Button variant="outline" onClick={async()=>{ await api.lps.banks.remove(lp.id, b.id); const rows=await api.lps.banks.list(lp.id); setList(rows||[]) }}>Delete</Button></td>
            </tr>
          ))}
          {(!list || list.length===0) && (<tr><td colSpan={4} className="py-4 text-center text-sm text-muted-foreground">No bank accounts</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}

function LPTerms({ lp }) {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ term_key:'', term_value:'' })
  useEffect(()=>{ if (lp) api.lps.terms.list(lp.id).then(setList).catch(()=>{}) }, [lp?.id])
  return (
    <div className="rounded-xl border p-3 space-y-2">
      <div className="grid sm:grid-cols-3 gap-2">
        <Input placeholder="Term key" value={form.term_key} onChange={e=> setForm(f=>({...f, term_key:e.target.value}))} />
        <Input placeholder="Term value" value={form.term_value} onChange={e=> setForm(f=>({...f, term_value:e.target.value}))} />
        <div className="text-right"><Button variant="outline" onClick={async()=>{ if(!form.term_key) return; await api.lps.terms.add(lp.id, form); setForm({ term_key:'', term_value:'' }); const rows=await api.lps.terms.list(lp.id); setList(rows||[]) }}>Add</Button></div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-gray-500"><tr className="border-b border-gray-200"><th className="text-left py-2">Key</th><th className="text-left py-2">Value</th><th className="text-right py-2">Actions</th></tr></thead>
        <tbody>
          {(list||[]).map(t=> (
            <tr key={t.id} className="border-b border-gray-100 last:border-0">
              <td className="py-2">{t.term_key}</td>
              <td className="py-2">{t.term_value||'-'}</td>
              <td className="py-2 text-right"><Button variant="outline" onClick={async()=>{ await api.lps.terms.remove(lp.id, t.id); const rows=await api.lps.terms.list(lp.id); setList(rows||[]) }}>Delete</Button></td>
            </tr>
          ))}
          {(!list || list.length===0) && (<tr><td colSpan={3} className="py-4 text-center text-sm text-muted-foreground">No terms</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}

function LPKyc({ lp }) {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ item:'', status:'Pending' })
  useEffect(()=>{ if (lp) api.lps.kyc.list(lp.id).then(setList).catch(()=>{}) }, [lp?.id])
  return (
    <div className="rounded-xl border p-3 space-y-2">
      <div className="grid sm:grid-cols-4 gap-2">
        <Input placeholder="Item" value={form.item} onChange={e=> setForm(f=>({...f, item:e.target.value}))} />
        <Select value={form.status} onValueChange={v=> setForm(f=>({...f, status:v}))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {['Pending','Approved','Rejected'].map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="sm:col-span-2 text-right"><Button variant="outline" onClick={async()=>{ if(!form.item) return; await api.lps.kyc.add(lp.id, form); setForm({ item:'', status:'Pending' }); const rows=await api.lps.kyc.list(lp.id); setList(rows||[]) }}>Add</Button></div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-gray-500"><tr className="border-b border-gray-200"><th className="text-left py-2">Item</th><th className="text-left py-2">Status</th><th className="text-right py-2">Actions</th></tr></thead>
        <tbody>
          {(list||[]).map(k=> (
            <tr key={k.id} className="border-b border-gray-100 last:border-0">
              <td className="py-2">{k.item}</td>
              <td className="py-2">
                <Select value={k.status} onValueChange={async(v)=>{ await api.lps.kyc.update(lp.id, k.id, { item: k.item, status: v }); const rows=await api.lps.kyc.list(lp.id); setList(rows||[]) }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Pending','Approved','Rejected'].map(s=> <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </td>
              <td className="py-2 text-right"><Button variant="outline" onClick={async()=>{ await api.lps.kyc.remove(lp.id, k.id); const rows=await api.lps.kyc.list(lp.id); setList(rows||[]) }}>Delete</Button></td>
            </tr>
          ))}
          {(!list || list.length===0) && (<tr><td colSpan={3} className="py-4 text-center text-sm text-muted-foreground">No KYC items</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}

function DealPipeline() {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rows, setRows] = useState([])
  const [sortKey, setSortKey] = useState('company')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)
  const [openFilter, setOpenFilter] = useState(false)
  const [filterStage, setFilterStage] = useState('all')
  const [filterSector, setFilterSector] = useState('all')
  const [filterRegion, setFilterRegion] = useState('all')
  const [selected, setSelected] = useState(new Set())
  useEffect(()=>{
    let mounted = true
    api.deals.list().then(data => { if (mounted) setRows(data||[]) }).catch(e=> setError(String(e))).finally(()=> setLoading(false))
    return ()=>{ mounted = false }
  },[])
  const filtered = rows
    .filter(d => [d.company, d.id, d.sector, d.region, d.owner].some(x => String(x).toLowerCase().includes(q.toLowerCase())))
    .filter(d => filterStage==='all'? true : d.stage===filterStage)
    .filter(d => filterSector==='all'? true : d.sector===filterSector)
    .filter(d => filterRegion==='all'? true : d.region===filterRegion)
  const list = [...filtered].sort((a,b)=>{
    const dir = sortDir==='asc'?1:-1
    const va = String(a[sortKey]||'').toLowerCase()
    const vb = String(b[sortKey]||'').toLowerCase()
    return va<vb?-1*dir:va>vb?1*dir:0
  })
  const pages = Math.max(1, Math.ceil(list.length / pageSize))
  const paged = list.slice((page-1)*pageSize, page*pageSize)
  return (
    <div className="space-y-4">
      <SectionHeader
        title="Pipeline"
        subtitle="从线索到 IC 的全流程"
        actions={
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground"/>
              <Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="搜索公司/行业/区域…" className="pl-8 w-64"/>
            </div>
            <Drawer open={openFilter} onOpenChange={setOpenFilter}>
              <DrawerTrigger asChild>
                <Button variant="outline"><Filter className="w-4 h-4 mr-2"/>Filters</Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Deal Filters</DrawerTitle>
                  <DrawerDescription>按阶段/行业/区域筛选</DrawerDescription>
                </DrawerHeader>
                <div className="grid sm:grid-cols-3 gap-3 p-3">
                  <div>
                    <Label>Stage</Label>
                    <Select value={filterStage} onValueChange={setFilterStage}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['all','Sourcing','IC','DD','LOI','Closed'].map(v=> <SelectItem key={v} value={v}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Sector</Label>
                    <Select value={filterSector} onValueChange={setFilterSector}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['all','Robotics','Software','Healthcare'].map(v=> <SelectItem key={v} value={v}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Region</Label>
                    <Select value={filterRegion} onValueChange={setFilterRegion}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['all','CN','US','EU'].map(v=> <SelectItem key={v} value={v}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DrawerFooter>
                  <Button variant="outline" onClick={()=>{ setFilterStage('all'); setFilterSector('all'); setFilterRegion('all') }}>Reset</Button>
                  <Button onClick={()=> setOpenFilter(false)}>Apply</Button>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
            <Button variant="outline" onClick={()=>{
              const data = (selected.size>0? filtered.filter(d=> selected.has(d.id)) : filtered)
              const rows = data.map(d => ({ id:d.id, company:d.company, stage:d.stage, owner:d.owner, sector:d.sector, region:d.region, next_step:d.next_step }))
              const header = Object.keys(rows[0]||{ id:'', company:'', stage:'', owner:'', sector:'', region:'', next_step:'' })
              const csv = [header.join(','), ...rows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n')
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
              const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'deals.csv'; a.click(); URL.revokeObjectURL(a.href)
            }}><Download className="w-4 h-4 mr-2"/>Export</Button>
          </div>
        }
      />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(loading ? PIPELINE : paged).map(d => (
              <div key={d.id} className="p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="font-medium">{d.company}</div>
                <div className="text-xs text-muted-foreground mb-2">{d.id} · {d.sector} · {d.region}</div>
                <div className="flex items-center justify-between">
                  <Badge>{d.stage}</Badge>
                  <div className="text-xs text-muted-foreground">{d.owner}</div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-sm text-muted-foreground p-6">无匹配结果</div>
            )}
          </div>
          {!loading && filtered.length>0 && (
            <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
              <div className="space-x-2">
                <Button variant="outline" onClick={()=>{ setSortKey('company'); setSortDir(d=> d==='asc'?'desc':'asc') }}>公司 {sortKey==='company' ? (sortDir==='asc'?'↑':'↓'):''}</Button>
                <Button variant="outline" onClick={()=>{ setSortKey('stage'); setSortDir(d=> d==='asc'?'desc':'asc') }}>阶段 {sortKey==='stage' ? (sortDir==='asc'?'↑':'↓'):''}</Button>
              </div>
              <div className="min-w-[320px]">
                <Pagination
                  total={filtered.length}
                  page={page}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={(n)=>{ setPage(1); setPageSize(n) }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      {error && <div className="text-sm text-red-600">{error}</div>}
    </div>
  )
}

function CapitalCalls() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ id: '', fund_id: '', total: '', status: 'Draft' })
  const [funds, setFunds] = useState([])
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { success, error: toastError } = useToast()
  const [allocOpen, setAllocOpen] = useState(false)
  const [allocRows, setAllocRows] = useState([])
  const [activeCall, setActiveCall] = useState(null)
  
  const [sortKey, setSortKey] = useState('id')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const pageSize = 8
  const sorted = useMemo(()=>{
    const arr = [...rows]
    return arr.sort((a,b)=>{
      const dir = sortDir==='asc'?1:-1
      if (sortKey==='total') return (Number(a.total)-Number(b.total))*dir
      const va = String(a[sortKey]||'').toLowerCase()
      const vb = String(b[sortKey]||'').toLowerCase()
      return va<vb?-1*dir:va>vb?1*dir:0
    })
  }, [rows, sortKey, sortDir])
  const pages = Math.max(1, Math.ceil(sorted.length/pageSize))
  const paged = sorted.slice((page-1)*pageSize, page*pageSize)
  const toggleSort = (key)=>{ if (sortKey===key) setSortDir(d=> d==='asc'?'desc':'asc'); else { setSortKey(key); setSortDir('asc') } }
  const load = async () => {
    try {
      setLoading(true)
      const [fs, cs] = await Promise.all([api.funds.list(), api.calls.list()])
      setFunds(fs || [])
      setRows(cs || [])
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }
  useEffect(()=>{ load() }, [])
  const onCreate = async () => {
    try {
      if (!form.id || !form.fund_id) return
      await api.calls.create({ id: form.id, fund_id: form.fund_id, total: Number(form.total||0), status: form.status })
      setOpen(false)
      setForm({ id: '', fund_id: '', total: '', status: 'Draft' })
      await load()
      success('Capital call created')
    } catch (e) {
      toastError(String(e))
    }
  }
  return (
    <div className="space-y-4">
      <SectionHeader title="Capital Calls" subtitle="按 LP 比例生成与发布" actions={<Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button><Plus className="w-4 h-4 mr-2"/>New Call</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Capital Call</DialogTitle>
            <DialogDescription>填写调用批次信息，按 LP 承诺比例自动生成。</DialogDescription>
          </DialogHeader>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="call-id">ID</Label>
              <Input id="call-id" value={form.id} onChange={e=>setForm(f=>({...f, id: e.target.value}))} placeholder="如 104" />
            </div>
            <div>
              <Label>Fund</Label>
              <Select value={form.fund_id} onValueChange={v=>setForm(f=>({...f, fund_id: v}))}>
                <SelectTrigger><SelectValue placeholder="选择基金"/></SelectTrigger>
                <SelectContent>
                  {funds.map(f => <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Total</Label>
              <Input type="number" value={form.total} onChange={e=>setForm(f=>({...f, total: e.target.value}))} placeholder="Amount" />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v=>setForm(f=>({...f, status: v}))}>
                <SelectTrigger><SelectValue placeholder="Draft"/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Posted">Posted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={onCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>} />
      <Card className="rounded-2xl hover:shadow-md transition-shadow">
        <CardHeader><CardTitle>最近调用</CardTitle><CardDescription>批次、金额、状态</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-500">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('id')}>ID {sortKey==='id' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-left py-2">Fund</th>
                  <th className="text-right py-2 cursor-pointer select-none" onClick={()=>toggleSort('total')}>Total {sortKey==='total' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('status')}>Status {sortKey==='status' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-right py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(loading ? [] : paged).map(r => (
                  <tr key={r.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="py-2">{r.id}</td>
                    <td className="py-2">{r.fund_id}</td>
                    <td className="py-2 text-right">{currency(r.total, 'USD')}</td>
                    <td className="py-2">{r.status}</td>
                    <td className="py-2 text-right space-x-2">
                      <Button
                        variant="outline"
                        onClick={async()=>{
                          if (!confirm('删除该调用?')) return;
                          try { await api.calls.remove(r.id); await load(); success('Deleted') } catch(e){ toastError(String(e)) }
                        }}
                      >Delete</Button>
                      <Button variant="outline" onClick={async()=>{
                        try { setActiveCall(r); const list = await api.calls.allocs.list(r.id); setAllocRows(list||[]); setAllocOpen(true) } catch(e){ toastError(String(e)) }
                      }}>Manage</Button>
                    </td>
                  </tr>
                ))}
                {(!loading && rows.length===0) && (
                  <tr><td colSpan={5} className="py-4 text-center text-sm text-muted-foreground">暂无数据</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {!loading && rows.length>0 && (
            <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
              <div>共 {rows.length} 条 · 第 {page} / {pages} 页</div>
              <div className="space-x-2">
                <Button variant="outline" onClick={()=> setPage(p=> Math.max(1, p-1))}>上一页</Button>
                <Button variant="outline" onClick={()=> setPage(p=> Math.min(pages, p+1))}>下一页</Button>
              </div>
            </div>
          )}
          {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
        </CardContent>
      </Card>
      <Drawer open={allocOpen} onOpenChange={setAllocOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Allocations · Call {activeCall?.id}</DrawerTitle>
            <DrawerDescription>按 LP 承诺比例自动生成，可导出</DrawerDescription>
          </DrawerHeader>
          <div className="p-3">
            <div className="mb-2 space-x-2">
              <Button variant="outline" onClick={async()=>{ try { await api.calls.allocs.generate(activeCall.id); const list=await api.calls.allocs.list(activeCall.id); setAllocRows(list||[]); success('Generated') } catch(e){ toastError(String(e)) } }}>Generate</Button>
              <Button variant="outline" onClick={async()=>{ try { await api.calls.allocs.clear(activeCall.id); setAllocRows([]); success('Cleared') } catch(e){ toastError(String(e)) } }}>Clear</Button>
              <Button variant="outline" onClick={async()=>{ try { await api.calls.allocs.publish(activeCall.id); const list=await api.calls.allocs.list(activeCall.id); setAllocRows(list||[]); success('Published') } catch(e){ toastError(String(e)) } }}>Publish</Button>
              <Button variant="outline" onClick={async()=>{ try { await api.calls.allocs.unpublish(activeCall.id); const list=await api.calls.allocs.list(activeCall.id); setAllocRows(list||[]); success('Unpublished') } catch(e){ toastError(String(e)) } }}>Unpublish</Button>
              <Button variant="outline" onClick={()=>{
                if ((allocRows||[]).length===0) return; const header=['lp_id','lp_name','amount','status'];
                const csv=[header.join(','), ...allocRows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n');
                const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`call_${activeCall.id}_allocs.csv`; a.click(); URL.revokeObjectURL(a.href);
              }}>Export</Button>
            </div>
            <table className="w-full text-sm">
              <thead className="text-gray-500">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2">LP</th>
                  <th className="text-right py-2">Amount</th>
                  <th className="text-left py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(allocRows||[]).map(a=> (
                  <tr key={a.lp_id} className="border-b border-gray-100 last:border-0">
                    <td className="py-2">{a.lp_id} · {a.lp_name}</td>
                    <td className="py-2 text-right">{currency(a.amount,'USD')}</td>
                    <td className="py-2">{a.status}</td>
                  </tr>
                ))}
                {(!allocRows || allocRows.length===0) && (
                  <tr><td colSpan={3} className="py-4 text-center text-sm text-muted-foreground">暂无分配</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <DrawerFooter>
            <Button variant="outline" onClick={()=> setAllocOpen(false)}>Close</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function Distributions() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ id: '', fund_id: '', total: '', dist_type: 'Return' })
  const [funds, setFunds] = useState([])
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { success, error: toastError } = useToast()
  const [allocOpen, setAllocOpen] = useState(false)
  const [allocRows, setAllocRows] = useState([])
  const [activeDist, setActiveDist] = useState(null)
  
  const [sortKey, setSortKey] = useState('id')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const sorted = useMemo(()=>{
    const arr = [...rows]
    return arr.sort((a,b)=>{
      const dir = sortDir==='asc'?1:-1
      if (sortKey==='total') return (Number(a.total)-Number(b.total))*dir
      const va = String(a[sortKey]||'').toLowerCase()
      const vb = String(b[sortKey]||'').toLowerCase()
      return va<vb?-1*dir:va>vb?1*dir:0
    })
  }, [rows, sortKey, sortDir])
  const pages = Math.max(1, Math.ceil(sorted.length/pageSize))
  const paged = sorted.slice((page-1)*pageSize, page*pageSize)
  const toggleSort = (key)=>{ if (sortKey===key) setSortDir(d=> d==='asc'?'desc':'asc'); else { setSortKey(key); setSortDir('asc') } }
  const load = async () => {
    try {
      setLoading(true)
      const [fs, ds] = await Promise.all([api.funds.list(), api.dists.list()])
      setFunds(fs || [])
      setRows(ds || [])
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }
  useEffect(()=>{ load() }, [])
  const onCreate = async () => {
    try {
      if (!form.id || !form.fund_id) return
      await api.dists.create({ id: form.id, fund_id: form.fund_id, total: Number(form.total||0), dist_type: form.dist_type })
      setOpen(false)
      setForm({ id: '', fund_id: '', total: '', dist_type: 'Return' })
      await load()
      success('Distribution created')
    } catch (e) {
      toastError(String(e))
    }
  }
  return (
    <div className="space-y-4">
      <SectionHeader title="Distributions" subtitle="返还与收益分配" actions={<Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button><Plus className="w-4 h-4 mr-2"/>New Dist</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Distribution</DialogTitle>
            <DialogDescription>填写分配批次信息。</DialogDescription>
          </DialogHeader>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="dist-id">ID</Label>
              <Input id="dist-id" value={form.id} onChange={e=>setForm(f=>({...f, id: e.target.value}))} placeholder="如 201" />
            </div>
            <div>
              <Label>Fund</Label>
              <Select value={form.fund_id} onValueChange={v=>setForm(f=>({...f, fund_id: v}))}>
                <SelectTrigger><SelectValue placeholder="选择基金"/></SelectTrigger>
                <SelectContent>
                  {funds.map(f => <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Total</Label>
              <Input type="number" value={form.total} onChange={e=>setForm(f=>({...f, total: e.target.value}))} placeholder="Amount" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={form.dist_type} onValueChange={v=>setForm(f=>({...f, dist_type: v}))}>
                <SelectTrigger><SelectValue placeholder="Return / Carry"/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Return">Return</SelectItem>
                  <SelectItem value="Carry">Carry</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={onCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>} />
      <Card className="rounded-2xl hover:shadow-md transition-shadow">
        <CardHeader><CardTitle>最近分配</CardTitle><CardDescription>批次、金额、口径、状态</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-500">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('id')}>ID {sortKey==='id' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-left py-2">Fund</th>
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('dist_type')}>Type {sortKey==='dist_type' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-right py-2 cursor-pointer select-none" onClick={()=>toggleSort('total')}>Total {sortKey==='total' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-left py-2 cursor-pointer select-none" onClick={()=>toggleSort('status')}>Status {sortKey==='status' ? (sortDir==='asc'?'↑':'↓'):''}</th>
                  <th className="text-right py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(loading ? [] : paged).map(r => (
                  <tr key={r.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="py-2">{r.id}</td>
                    <td className="py-2">{r.fund_id}</td>
                    <td className="py-2">{r.dist_type}</td>
                    <td className="py-2 text-right">{currency(r.total, 'USD')}</td>
                    <td className="py-2">{r.status}</td>
                    <td className="py-2 text-right space-x-2">
                      <Button
                        variant="outline"
                        onClick={async()=>{
                          if (!confirm('删除该分配?')) return;
                          try { await api.dists.remove(r.id); await load(); success('Deleted') } catch(e){ toastError(String(e)) }
                        }}
                      >Delete</Button>
                      <Button variant="outline" onClick={async()=>{ try { setActiveDist(r); const list=await api.dists.allocs.list(r.id); setAllocRows(list||[]); setAllocOpen(true) } catch(e){ toastError(String(e)) } }}>Manage</Button>
                    </td>
                  </tr>
                ))}
                {(!loading && rows.length===0) && (
                  <tr><td colSpan={6} className="py-4 text-center text-sm text-muted-foreground">暂无数据</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
          {!loading && rows.length>0 && (
            <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
              <div>共 {rows.length} 条 · 第 {page} / {pages} 页</div>
              <div className="space-x-2">
                <Button variant="outline" onClick={()=> setPage(p=> Math.max(1, p-1))}>上一页</Button>
                <Button variant="outline" onClick={()=> setPage(p=> Math.min(pages, p+1))}>下一页</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <Drawer open={allocOpen} onOpenChange={setAllocOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Allocations · Dist {activeDist?.id}</DrawerTitle>
            <DrawerDescription>按 LP 承诺比例自动生成，可导出</DrawerDescription>
          </DrawerHeader>
          <div className="p-3">
            <div className="mb-2 space-x-2">
              <Button variant="outline" onClick={async()=>{ try { await api.dists.allocs.generate(activeDist.id); const list=await api.dists.allocs.list(activeDist.id); setAllocRows(list||[]); success('Generated') } catch(e){ toastError(String(e)) } }}>Generate</Button>
              <Button variant="outline" onClick={async()=>{ try { await api.dists.allocs.clear(activeDist.id); setAllocRows([]); success('Cleared') } catch(e){ toastError(String(e)) } }}>Clear</Button>
              <Button variant="outline" onClick={async()=>{ try { await api.dists.allocs.publish(activeDist.id); const list=await api.dists.allocs.list(activeDist.id); setAllocRows(list||[]); success('Published') } catch(e){ toastError(String(e)) } }}>Publish</Button>
              <Button variant="outline" onClick={async()=>{ try { await api.dists.allocs.unpublish(activeDist.id); const list=await api.dists.allocs.list(activeDist.id); setAllocRows(list||[]); success('Unpublished') } catch(e){ toastError(String(e)) } }}>Unpublish</Button>
              <Button variant="outline" onClick={()=>{
                if ((allocRows||[]).length===0) return; const header=['lp_id','lp_name','amount','status'];
                const csv=[header.join(','), ...allocRows.map(r=> header.map(k=> JSON.stringify(r[k]??'')).join(','))].join('\n');
                const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`dist_${activeDist.id}_allocs.csv`; a.click(); URL.revokeObjectURL(a.href);
              }}>Export</Button>
            </div>
            <table className="w-full text-sm">
              <thead className="text-gray-500">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2">LP</th>
                  <th className="text-right py-2">Amount</th>
                  <th className="text-left py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(allocRows||[]).map(a=> (
                  <tr key={a.lp_id} className="border-b border-gray-100 last:border-0">
                    <td className="py-2">{a.lp_id} · {a.lp_name}</td>
                    <td className="py-2 text-right">{currency(a.amount,'USD')}</td>
                    <td className="py-2">{a.status}</td>
                  </tr>
                ))}
                {(!allocRows || allocRows.length===0) && (
                  <tr><td colSpan={3} className="py-4 text-center text-sm text-muted-foreground">暂无分配</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <DrawerFooter>
            <Button variant="outline" onClick={()=> setAllocOpen(false)}>Close</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function ValuationKPI() {
  const [vals, setVals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(()=>{
    let mounted = true
    api.valuations.list().then(data=>{ if(mounted) setVals(data||[]) }).catch(e=> setError(String(e))).finally(()=> setLoading(false))
    return ()=>{ mounted = false }
  },[])
  return (
    <div className="space-y-4">
      <SectionHeader title="Valuation" subtitle="估值口径、方法与审计链" />
      <Tabs defaultValue="recent">
        <TabsList>
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="method">Methodology</TabsTrigger>
        </TabsList>
        <TabsContent value="recent">
          <Card className="rounded-2xl">
            <CardHeader><CardTitle>近期估值</CardTitle><CardDescription>示例数据</CardDescription></CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {(loading ? VALUATIONS : vals).map(v => (
                  <div key={v.id} className="p-3 rounded-xl border border-gray-200">
                    <div className="font-medium">{v.deal || v.deal_id}</div>
                    <div className="text-xs text-muted-foreground mb-2">{v.method} · {(v.as_of || v.asOf)}</div>
                    <div className="text-sm">NAV {currency(v.nav, 'USD')}</div>
                  </div>
                ))}
              </div>
              {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="method">
          <Card className="rounded-2xl">
            <CardHeader><CardTitle>估值方法说明</CardTitle><CardDescription>Market / DCF / Comps</CardDescription></CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>Market：参考同类交易/二级市场倍数</div>
                <div>DCF：现金流折现，假设透明</div>
                <div>Comps：可比公司多因子</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function PerformanceDashboard() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Performance" subtitle="TVPI/DPI/IRR 与分层指标" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">图表占位：TVPI / DPI / IRR / Cashflows</div>
        </CardContent>
      </Card>
    </div>
  )
}

function ReportsPortal() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Reports/Portal" subtitle="报表模板、LP Portal 与下载水印" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">入口：定期报告、估值说明、监管报送。</div>
        </CardContent>
      </Card>
    </div>
  )
}

function WorkflowBPMN() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Workflow" subtitle="审批流与任务追踪" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">占位：BPMN/状态机、任务与 SLA。</div>
        </CardContent>
      </Card>
    </div>
  )
}

function PermissionsMatrix() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Permissions" subtitle="角色/数据域（RLS/ABAC）" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">占位：矩阵与审计日志入口。</div>
        </CardContent>
      </Card>
    </div>
  )
}

function DocumentVault() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Document Vault" subtitle="签名 URL、分类与水印" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">占位：文档列表与过滤。</div>
        </CardContent>
      </Card>
    </div>
  )
}

function AuditTrail() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Audit" subtitle="关键操作审计与保留" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">占位：变更记录与导出。</div>
        </CardContent>
      </Card>
    </div>
  )
}

function IntegrationsBankCustody() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Integrations" subtitle="银行/托管/ERP/KMS 接入" />
      <Card className="rounded-2xl">
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {["Bank SFTP", "Custodian CSV", "ERP GL API", "KMS/密钥管理"].map((t,i)=>(
              <div key={i} className="border rounded-xl p-3">
                <div className="font-medium">{t}</div>
                <div className="text-xs text-muted-foreground">状态：Connected · 上次：5m ago</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function SettingsAdmin() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Settings" subtitle="租户、币种与 FX、费率模板、文档模板" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>系统参数</CardTitle><CardDescription>全局配置与模板管理</CardDescription></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center justify-between border rounded-xl px-3 py-2">
              <div>
                <div className="font-medium">Dark Mode</div>
                <div className="text-xs text-muted-foreground">实验性</div>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between border rounded-xl px-3 py-2">
              <div>
                <div className="font-medium">Watermark</div>
                <div className="text-xs text-muted-foreground">下载加水印</div>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const NAV_ITEMS = [
  { key: 'funds', label: 'Funds', icon: PiggyBank, comp: FundsOverview },
  { key: 'lps', label: 'LPs', icon: Users, comp: LPsAndCommitments },
  { key: 'pipeline', label: 'Pipeline', icon: Building2, comp: DealPipeline },
  { key: 'calls', label: 'Calls', icon: Wallet, comp: CapitalCalls },
  { key: 'dists', label: 'Distributions', icon: TrendingUp, comp: Distributions },
  { key: 'valuation', label: 'Valuation', icon: BarChart3, comp: ValuationKPI },
  { key: 'performance', label: 'Performance', icon: BarChart3, comp: PerformanceDashboard },
  { key: 'reports', label: 'Reports/Portal', icon: FileText, comp: ReportsPortal },
  { key: 'workflow', label: 'Workflow', icon: ClipboardList, comp: WorkflowBPMN },
  { key: 'permissions', label: 'Permissions', icon: Shield, comp: PermissionsMatrix },
  { key: 'vdr', label: 'Document Vault', icon: FileText, comp: DocumentVault },
  { key: 'audit', label: 'Audit', icon: CheckCircle2, comp: AuditTrail },
  { key: 'integrations', label: 'Integrations', icon: Globe, comp: IntegrationsBankCustody },
  { key: 'settings', label: 'Settings', icon: Settings2, comp: SettingsAdmin },
]

function ThemeToggle() {
  const [isDark, setIsDark] = useState(false)
  useEffect(()=>{
    const has = document.documentElement.classList.contains('dark')
    setIsDark(has)
  }, [])
  useEffect(()=>{
    const root = document.documentElement
    if (isDark) root.classList.add('dark'); else root.classList.remove('dark')
  }, [isDark])
  return (
    <button
      className={`h-9 px-3 rounded-xl border text-sm ${isDark? 'bg-black text-white border-black' : 'bg-transparent border-gray-300 hover:bg-gray-100'}`}
      onClick={()=> setIsDark(v=>!v)}
    >{isDark? 'Dark' : 'Light'}</button>
  )
}

export default function App() {
  const [active, setActive] = useState('funds')
  const location = useLocation()
  const routeLPId = useMemo(()=>{
    const m = /^\/lps\/([^/]+)$/.exec(location.pathname)
    return m ? decodeURIComponent(m[1]) : null
  }, [location.pathname])
  const ActiveComp = useMemo(() => NAV_ITEMS.find(n => n.key===active)?.comp || FundsOverview, [active])

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-background to-muted/20">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur dark:bg-card/80">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <KeySquare className="w-5 h-5"/>
            <span className="font-semibold tracking-tight">PE Ops Suite — MVP</span>
          </div>
          <div className="flex-1" />
          <div className="hidden md:flex items-center gap-2">
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground"/>
              <Input placeholder="Search funds, LPs, deals…" className="pl-8"/>
            </div>
            <Button variant="outline" size="icon"><Bell className="w-4 h-4"/></Button>
            <Button variant="outline" size="icon"><Settings2 className="w-4 h-4"/></Button>
            {/* Theme toggle */}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-12 gap-4">
        <aside className="md:col-span-3 lg:col-span-2">
          <nav className="space-y-1">
            {NAV_ITEMS.map(item => {
              const isActive = active === item.key
              return (
                <div key={item.key} className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="navActive"
                      className="absolute inset-0 rounded-xl bg-black border border-black"
                      transition={{ type: 'spring', stiffness: 420, damping: 40 }}
                    />
                  )}
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActive(item.key)}
                    className={`relative z-10 inline-flex items-center justify-center rounded-xl border text-sm font-medium transition-[background-color,opacity,transform] active:scale-[0.98] h-9 px-3 w-full justify-start ${isActive ? 'text-white border-transparent hover:opacity-90' : 'text-gray-900 border-transparent hover:bg-gray-100'}`}
                  >
                    {isActive && <span className="absolute left-1 top-1 bottom-1 w-0.5 rounded-full bg-white/90" />}
                    <item.icon className={`w-4 h-4 mr-2 ${isActive ? 'text-white' : 'text-gray-600'}`} />{item.label}
                  </button>
                </div>
              )
            })}
          </nav>
          <div className="mt-4 p-3 rounded-xl border text-xs text-muted-foreground">
            交互说明：左侧切换模块；右上角全局搜索与通知；关键流程（Call/Dist/Valuation）均内置审批/导出与水印分发入口。
          </div>
        </aside>

        <section className="md:col-span-9 lg:col-span-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {routeLPId ? (
                <LPsAndCommitments routeLpId={routeLPId} />
              ) : (
                <ActiveComp onOpenCreate={() => {}} />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white/70">
        <div className="max-w-6xl mx-auto px-4 py-4 text-xs text-gray-500">
          © 2025 PE Ops Suite (eFront-like) · 此为交互草图（MVP），用于需求评审与迭代。
        </div>
      </footer>
    </div>
  )
}
