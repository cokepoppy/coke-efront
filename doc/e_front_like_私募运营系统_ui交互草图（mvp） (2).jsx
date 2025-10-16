import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Filter,
  FileText,
  Download,
  Users,
  Building2,
  PiggyBank,
  TrendingUp,
  BarChart3,
  ClipboardList,
  Wallet,
  CheckCircle2,
  LockOpen,
  ChevronRight,
  Settings2,
  Search,
  Bell,
  Shield,
  Globe,
  KeySquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";

// =============================================================
// Mock Data (kept same for visual/demo parity)
// =============================================================
const FUNDS = [
  { id: "F-2022-1", name: "CM Sec PE Fund I", currency: "USD", vintage: 2022, aum: 300_000_000, undrawn: 120_000_000, status: "Active" },
  { id: "F-2024-1", name: "Growth Opportunities II", currency: "CNY", vintage: 2024, aum: 2_100_000_000, undrawn: 800_000_000, status: "Fundraising" },
];

const PIPELINE = [
  { id: "D-0192", company: "Alpha Robotics", stage: "DD", owner: "Ivy", sector: "Robotics", region: "CN", next: "Site visit 10/21" },
  { id: "D-0203", company: "Neptune SaaS", stage: "IC", owner: "Leo", sector: "Software", region: "US", next: "IC pack finalize" },
  { id: "D-0210", company: "Cedar Biotech", stage: "LOI", owner: "Ming", sector: "Healthcare", region: "CN", next: "LOI countersign" },
];

const LPS = [
  { id: "LP-001", name: "Phoenix Insurance", kyc: "Approved", commitment: 80_000_000, sideLetter: true },
  { id: "LP-002", name: "EverSpring University Endowment", kyc: "Pending", commitment: 25_000_000, sideLetter: false },
  { id: "LP-003", name: "Harbor Family Office", kyc: "Approved", commitment: 10_000_000, sideLetter: false },
];

const VALUATIONS = [
  { id: "V-0008", deal: "Alpha Robotics", asOf: "2025-09-30", method: "Market", nav: 51_200_000, preparedBy: "Ivy" },
  { id: "V-0009", deal: "Neptune SaaS", asOf: "2025-09-30", method: "DCF", nav: 73_400_000, preparedBy: "Leo" },
];

// =============================================================
// Helpers & Lightweight Smoke Tests
// =============================================================
const currency = (n: number, ccy = "USD") => new Intl.NumberFormat(undefined, { style: "currency", currency: ccy }).format(n);

// Simple runtime smoke tests (won't throw; logs to console). Useful in canvas env.
function runSmokeTests() {
  try {
    const totalAUM = FUNDS.reduce((s, f) => s + f.aum, 0);
    const totalUndrawn = FUNDS.reduce((s, f) => s + f.undrawn, 0);
    console.log("[TEST] FUNDS total AUM == 2.4B?", totalAUM === 2_400_000_000);
    console.log("[TEST] FUNDS total Undrawn == 920M?", totalUndrawn === 920_000_000);

    const lpTotal = LPS.reduce((s, l) => s + l.commitment, 0); // 115,000,000
    const percSum = LPS.reduce((s, l) => s + (l.commitment / lpTotal) * 100, 0);
    const withinTolerance = Math.abs(percSum - 100) < 0.0001;
    console.log("[TEST] LP allocation % sums ~ 100%:", withinTolerance, percSum);

    const cur = currency(1000);
    console.log("[TEST] currency() returns a string:", typeof cur === "string", cur);
  } catch (e) {
    console.warn("[TEST] Smoke tests encountered an error:", e);
  }
}
runSmokeTests();

// =============================================================
// UI atoms
// =============================================================
const Stat = ({ label, value, icon: Icon }: { label: string; value: string; icon: any }) => (
  <Card className="rounded-2xl shadow-sm" data-testid={`stat-${label}`}>
    <CardHeader className="pb-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="w-4 h-4" /> {label}</div>
      <CardTitle className="text-2xl mt-1">{value}</CardTitle>
    </CardHeader>
  </Card>
);

const SectionHeader = ({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
    <div>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
    <div className="flex items-center gap-2">{actions}</div>
  </div>
);

// =============================================================
// Screens
// =============================================================
function FundsOverview({ onOpenCreate }: { onOpenCreate: () => void }) {
  const totals = useMemo(() => {
    const aum = FUNDS.reduce((s, f) => s + f.aum, 0);
    const undrawn = FUNDS.reduce((s, f) => s + f.undrawn, 0);
    return { aum, undrawn };
  }, []);

  return (
    <div className="space-y-4" data-testid="screen-funds">
      <SectionHeader
        title="Funds Overview"
        subtitle="AUM、未调用承诺、状态与近期任务"
        actions={
          <>
            <Button variant="outline"><Filter className="w-4 h-4 mr-2"/>Filters</Button>
            <Button onClick={onOpenCreate}><Plus className="w-4 h-4 mr-2"/>New Fund</Button>
          </>
        }
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total AUM" value={currency(totals.aum, "USD")} icon={PiggyBank} />
        <Stat label="Undrawn Capital" value={currency(totals.undrawn, "USD")} icon={Wallet} />
        <Stat label="Active Funds" value={String(FUNDS.filter(f=>f.status!=="Closed").length)} icon={TrendingUp} />
        <Stat label="Tasks Due (7d)" value={"5"} icon={ClipboardList} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Funds</CardTitle>
            <CardDescription>基础台账</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {FUNDS.map(f => (
                <div key={f.id} className="flex items-center justify-between p-3 rounded-xl border hover:bg-accent">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{f.name}</div>
                    <div className="text-xs text-muted-foreground">{f.id} · {f.currency} · Vintage {f.vintage} · {f.status}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">AUM {currency(f.aum, f.currency === "CNY"? "CNY":"USD")}</div>
                    <div className="text-xs text-muted-foreground">Undrawn {currency(f.undrawn, f.currency === "CNY"? "CNY":"USD")}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>审批、资本金流程、文档发布</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="flex items-center justify-between border p-3 rounded-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <Badge variant="secondary">Capital Call</Badge>
                  <div className="truncate">Fund I · Call #{102+i} 已提交审批 · 2025-10-12</div>
                </div>
                <ChevronRight className="w-4 h-4"/>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LPsAndCommitments() {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-4" data-testid="screen-lps">
      <SectionHeader
        title="LP & Commitments"
        subtitle="LP 台账、承诺额、KYC/Side Letter（高保真表头示意）"
        actions={
          <>
            <Input placeholder="Search LPs…" className="w-56" />
            <Button onClick={()=>setOpen(true)}><Plus className="w-4 h-4 mr-2"/>Add LP</Button>
          </>
        }
      />

      <Card className="rounded-2xl">
        <CardContent className="p-0">
          {/* High-fidelity header with sort/filter placeholders */}
          <div className="grid grid-cols-12 px-4 py-3 text-xs text-muted-foreground">
            <div className="col-span-4">LP<br/><span className="text-[10px]">(sortable, sticky)</span></div>
            <div className="col-span-2">KYC<br/><span className="text-[10px]">(filter: Approved/Pending)</span></div>
            <div className="col-span-2">Commitment (USD)<br/><span className="text-[10px]">(sum footer)</span></div>
            <div className="col-span-2">Commitment FX<br/><span className="text-[10px]">(CNY/EUR etc.)</span></div>
            <div className="col-span-1">Side Letter</div>
            <div className="col-span-1 text-right">→</div>
          </div>
          <div className="divide-y">
            {LPS.map(lp => (
              <div key={lp.id} className="grid grid-cols-12 items-center px-4 py-3 hover:bg-accent/40">
                <div className="col-span-4">
                  <div className="font-medium">{lp.name}</div>
                  <div className="text-xs text-muted-foreground">{lp.id}</div>
                </div>
                <div className="col-span-2">
                  <Badge variant={lp.kyc === "Approved"? "default":"secondary"}>{lp.kyc}</Badge>
                </div>
                <div className="col-span-2">{currency(lp.commitment, "USD")}</div>
                <div className="col-span-2 text-muted-foreground">—</div>
                <div className="col-span-1">{lp.sideLetter? <Badge variant="outline">Yes</Badge> : <Badge variant="secondary">No</Badge>}</div>
                <div className="col-span-1 flex justify-end"><ChevronRight className="w-4 h-4"/></div>
              </div>
            ))}
          </div>
          <div className="px-4 py-2 text-right text-xs text-muted-foreground">Total Commitment: {currency(LPS.reduce((s,l)=>s+l.commitment,0))}</div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>新增 LP</DialogTitle>
            <DialogDescription>录入基础信息与承诺额，后续可补充 KYC 与 Side Letter 条款。</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>名称</Label>
              <Input placeholder="Limited Partner, LLC"/>
            </div>
            <div>
              <Label>承诺额 (USD)</Label>
              <Input type="number" placeholder="10000000"/>
            </div>
            <div>
              <Label>原始币种</Label>
              <Select defaultValue="USD"><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{["USD","CNY","EUR"].map(c=> <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
            </div>
            <div>
              <Label>联系人</Label>
              <Input placeholder="jane.doe@lp.com"/>
            </div>
            <div className="flex items-end gap-3">
              <Switch id="sideletter"/>
              <Label htmlFor="sideletter">含 Side Letter</Label>
            </div>
            <div className="col-span-2">
              <Label>备注</Label>
              <Textarea placeholder="条款差异、汇兑政策等"/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline">Cancel</Button>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DealPipeline() {
  return (
    <div className="space-y-4" data-testid="screen-pipeline">
      <SectionHeader
        title="Deal Pipeline"
        subtitle="Sourcing → IOI → LOI → DD → IC → Closed"
        actions={<Button variant="outline"><Download className="w-4 h-4 mr-2"/>Export CSV</Button>}
      />

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="dd">DD</TabsTrigger>
          <TabsTrigger value="ic">IC</TabsTrigger>
          <TabsTrigger value="loi">LOI</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <div className="grid md:grid-cols-3 gap-4">
            {PIPELINE.map(p => (
              <Card key={p.id} className="rounded-2xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{p.company}</CardTitle>
                    <Badge>{p.stage}</Badge>
                  </div>
                  <CardDescription>{p.sector} · {p.region} · Owner {p.owner}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">Next: {p.next}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button variant="outline" size="sm"><FileText className="w-4 h-4 mr-1"/>DD list</Button>
                    <Button size="sm">Open</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CapitalCalls() {
  const [drawer, setDrawer] = useState(false);
  const [wizard, setWizard] = useState(false);
  return (
    <div className="space-y-4" data-testid="screen-calls">
      <SectionHeader
        title="Capital Calls"
        subtitle="按 LP 分摊、生成 PDF 通知、审批与回款核对"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={()=>setDrawer(true)}><Plus className="w-4 h-4 mr-2"/>Quick Create</Button>
            <Button onClick={()=>setWizard(true)}><ClipboardList className="w-4 h-4 mr-2"/>Wizard</Button>
          </div>
        }
      />

      <Card className="rounded-2xl">
        <CardContent className="p-0">
          <div className="grid grid-cols-12 px-4 py-3 text-xs text-muted-foreground">
            <div className="col-span-3">Fund</div>
            <div className="col-span-2">Call #</div>
            <div className="col-span-2">Call Date</div>
            <div className="col-span-2">Total</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1 text-right">→</div>
          </div>
          <div className="divide-y">
            {[101,102,103].map(n => (
              <div key={n} className="grid grid-cols-12 items-center px-4 py-3 hover:bg-accent/40">
                <div className="col-span-3">CM Sec PE Fund I</div>
                <div className="col-span-2">{n}</div>
                <div className="col-span-2">2025-10-12</div>
                <div className="col-span-2">{currency(6_500_000)}</div>
                <div className="col-span-2 flex items-center gap-2"><LockOpen className="w-4 h-4"/> Draft</div>
                <div className="col-span-1 flex justify-end"><ChevronRight className="w-4 h-4"/></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Create Drawer */}
      <Drawer open={drawer} onOpenChange={setDrawer}>
        <DrawerContent className="rounded-t-2xl">
          <DrawerHeader>
            <DrawerTitle>新建 Capital Call</DrawerTitle>
            <DrawerDescription>选择基金与金额，系统自动按 LP 承诺额比例分摊，可二次调整。</DrawerDescription>
          </DrawerHeader>
          <div className="px-6 pb-6 grid grid-cols-3 gap-4">
            <div className="col-span-1">
              <Label>Fund</Label>
              <Select defaultValue="F-2022-1">
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>
                  {FUNDS.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-1">
              <Label>Total Amount (USD)</Label>
              <Input type="number" defaultValue={6500000}/>
            </div>
            <div className="col-span-1">
              <Label>Due Date</Label>
              <Input type="date" defaultValue="2025-10-28"/>
            </div>

            <div className="col-span-3">
              <Label>分配结果（可编辑）</Label>
              <div className="mt-2 rounded-xl border overflow-hidden">
                <div className="grid grid-cols-12 px-4 py-2 text-xs text-muted-foreground">
                  <div className="col-span-5">LP</div>
                  <div className="col-span-3">Commitment</div>
                  <div className="col-span-3">Allocated</div>
                  <div className="col-span-1 text-right">%</div>
                </div>
                <div className="divide-y">
                  {LPS.map(lp => (
                    <div key={lp.id} className="grid grid-cols-12 items-center px-4 py-2">
                      <div className="col-span-5">{lp.name}</div>
                      <div className="col-span-3 text-muted-foreground">{currency(lp.commitment)}</div>
                      <div className="col-span-3"><Input defaultValue={Math.round(6500000 * lp.commitment / (LPS.reduce((s,l)=>s+l.commitment,0)))} /></div>
                      <div className="col-span-1 text-right text-xs">{Math.round(100 * lp.commitment / (LPS.reduce((s,l)=>s+l.commitment,0)))}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <DrawerFooter className="px-6 pb-6">
            <div className="flex-1" />
            <Button variant="outline">Save Draft</Button>
            <Button>Submit for Approval</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Wizard (3 Steps) */}
      <Dialog open={wizard} onOpenChange={setWizard}>
        <DialogContent className="rounded-2xl max-w-3xl">
          <DialogHeader>
            <DialogTitle>Capital Call 向导</DialogTitle>
            <DialogDescription>分 3 步：金额 → 分摊 → 预览&通知</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="step1">
            <TabsList>
              <TabsTrigger value="step1">① 金额</TabsTrigger>
              <TabsTrigger value="step2">② 分摊</TabsTrigger>
              <TabsTrigger value="step3">③ 预览&通知</TabsTrigger>
            </TabsList>
            <TabsContent value="step1" className="mt-4 grid grid-cols-3 gap-4">
              <div>
                <Label>Fund</Label>
                <Select defaultValue="F-2022-1"><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{FUNDS.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent></Select>
              </div>
              <div>
                <Label>Total Amount (USD)</Label>
                <Input type="number" defaultValue={6500000}/>
              </div>
              <div>
                <Label>Due Date</Label>
                <Input type="date" defaultValue="2025-10-28"/>
              </div>
            </TabsContent>
            <TabsContent value="step2" className="mt-4">
              <div className="rounded-xl border overflow-hidden">
                <div className="grid grid-cols-12 px-4 py-2 text-xs text-muted-foreground">
                  <div className="col-span-5">LP</div>
                  <div className="col-span-3">Commitment</div>
                  <div className="col-span-3">Allocated (可调整)</div>
                  <div className="col-span-1 text-right">%</div>
                </div>
                <div className="divide-y">
                  {LPS.map(lp => (
                    <div key={lp.id} className="grid grid-cols-12 items-center px-4 py-2">
                      <div className="col-span-5">{lp.name}</div>
                      <div className="col-span-3 text-muted-foreground">{currency(lp.commitment)}</div>
                      <div className="col-span-3"><Input defaultValue={Math.round(6500000 * lp.commitment / (LPS.reduce((s,l)=>s+l.commitment,0)))} /></div>
                      <div className="col-span-1 text-right text-xs">{Math.round(100 * lp.commitment / (LPS.reduce((s,l)=>s+l.commitment,0)))}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
            <TabsContent value="step3" className="mt-4 space-y-3">
              <div className="rounded-xl border p-3 text-sm text-muted-foreground">预览 PDF 通知（含 LP 名称、水印、金额、汇款信息）；选择通知方式（邮件/Portal 推送）。</div>
              <div className="flex justify-end gap-2">
                <Button variant="outline">Back</Button>
                <Button>Generate & Send</Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Distributions() {
  return (
    <div className="space-y-4" data-testid="screen-dists">
      <SectionHeader
        title="Distributions"
        subtitle="收益/返还/Carry 分配、税务与对账"
        actions={<Button variant="outline"><FileText className="w-4 h-4 mr-2"/>Templates</Button>}
      />
      <Card className="rounded-2xl">
        <CardContent className="p-0">
          <div className="grid grid-cols-12 px-4 py-3 text-xs text-muted-foreground">
            <div className="col-span-3">Fund</div>
            <div className="col-span-2">Dist #</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-2">Total</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1 text-right">→</div>
          </div>
          <div className="divide-y">
            {[201,202].map(n => (
              <div key={n} className="grid grid-cols-12 items-center px-4 py-3 hover:bg-accent/40">
                <div className="col-span-3">Growth Opportunities II</div>
                <div className="col-span-2">{n}</div>
                <div className="col-span-2">Return</div>
                <div className="col-span-2">{currency(4_200_000, "CNY")}</div>
                <div className="col-span-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Posted</div>
                <div className="col-span-1 flex justify-end"><ChevronRight className="w-4 h-4"/></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ValuationKPI() {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-4" data-testid="screen-valuation">
      <SectionHeader
        title="Valuation & KPI"
        subtitle="公允价值与投后经营指标"
        actions={<Button onClick={()=>setOpen(true)}><Plus className="w-4 h-4 mr-2"/>New Valuation</Button>}
      />

      <div className="grid md:grid-cols-2 gap-4">
        {VALUATIONS.map(v => (
          <Card key={v.id} className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base">{v.deal}</CardTitle>
              <CardDescription>{v.asOf} · {v.method} · Prepared by {v.preparedBy}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm">NAV {currency(v.nav)}</div>
              <div className="mt-3 flex items-center gap-2">
                <Button variant="outline" size="sm"><BarChart3 className="w-4 h-4 mr-1"/>Assumptions</Button>
                <Button size="sm"><Download className="w-4 h-4 mr-1"/>Valuation Pack</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>新增估值</DialogTitle>
            <DialogDescription>录入 As-of 日期、方法与关键假设。</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Deal</Label>
              <Input placeholder="Alpha Robotics"/>
            </div>
            <div>
              <Label>As of</Label>
              <Input type="date" defaultValue="2025-09-30"/>
            </div>
            <div>
              <Label>Method</Label>
              <Select defaultValue="Market">
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Market">Market</SelectItem>
                  <SelectItem value="DCF">DCF</SelectItem>
                  <SelectItem value="Cost">Cost</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>NAV (USD)</Label>
              <Input type="number" defaultValue={50000000}/>
            </div>
            <div className="col-span-2">
              <Label>关键假设</Label>
              <Textarea placeholder="收入增速、倍数、折现率等"/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline">Cancel</Button>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReportsPortal() {
  return (
    <div className="space-y-4" data-testid="screen-reports">
      <SectionHeader
        title="Reports & LP Portal"
        subtitle="基金报表、LP 对账单、文档分发与水印"
        actions={<Button variant="outline"><Shield className="w-4 h-4 mr-2"/>Watermark Settings</Button>}
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Reports</CardTitle>
            <CardDescription>按期间生成 NAV/Capital Account/Quarterly Pack</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <Select defaultValue="F-2022-1">
                <SelectTrigger className="w-64"><SelectValue/></SelectTrigger>
                <SelectContent>
                  {FUNDS.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input type="month" defaultValue="2025-09" className="w-40"/>
              <Button><FileText className="w-4 h-4 mr-2"/>Generate</Button>
            </div>
            <div className="rounded-xl border p-3 text-sm text-muted-foreground">生成记录将自动归档到文档库并推送至 LP Portal，下载即水印。</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>LP Portal Preview</CardTitle>
            <CardDescription>LP 登录后可见的持仓、报表与文档</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Phoenix Insurance</div>
                  <div className="text-xs text-muted-foreground">Last login 2025-10-13 10:24</div>
                </div>
                <Button variant="outline" size="sm"><Globe className="w-4 h-4 mr-1"/>Impersonate</Button>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-lg border p-3">
                  <div className="text-xs text-muted-foreground">Commitment</div>
                  <div className="font-semibold">{currency(80_000_000)}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-xs text-muted-foreground">Called</div>
                  <div className="font-semibold">{currency(36_000_000)}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-xs text-muted-foreground">Uncalled</div>
                  <div className="font-semibold">{currency(44_000_000)}</div>
                </div>
              </div>
              <Button className="w-full"><Download className="w-4 h-4 mr-2"/>Capital Account Statement (PDF)</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// --- Additional Screens ---
function PerformanceDashboard() {
  return (
    <div className="space-y-4" data-testid="screen-performance">
      <SectionHeader
        title="Performance"
        subtitle="基金与组合绩效：TVPI / DPI / RVPI / IRR / PME、归因与对标"
        actions={<Button variant="outline"><Download className="w-4 h-4 mr-2"/>Export Pack</Button>}
      />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="rounded-2xl lg:col-span-2">
          <CardHeader>
            <CardTitle>Fund-Level KPIs</CardTitle>
            <CardDescription>按期间与基金筛选的核心指标</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-3 text-sm">
              {[["TVPI","1.72x"],["DPI","0.46x"],["RVPI","1.26x"],["Gross IRR","23.4%"],["Net IRR","18.1%"]].map(([k,v])=> (
                <div key={String(k)} className="rounded-xl border p-3">
                  <div className="text-xs text-muted-foreground">{k}</div>
                  <div className="font-semibold">{v}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Benchmark (PME)</CardTitle>
            <CardDescription>与公共市场指数对标</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border p-3 text-sm text-muted-foreground">示意：PME Alpha +2.1%，对标 CSI300 / S&P 500（可切换）。</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Attribution</CardTitle>
            <CardDescription>按行业 / 地区 / Deal Owner 的回报归因</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border p-3 text-sm text-muted-foreground">示意：热力格子 + Top / Bottom 5 标的列表。</div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Vintage Analysis</CardTitle>
            <CardDescription>Vintage × Strategy 分层绩效</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border p-3 text-sm text-muted-foreground">示意：瀑布 / 箱线图 / Cohort 表。</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Cash Flow Timeline</CardTitle>
          <CardDescription>Call / Distribution / NAV 曲线</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border p-4 text-sm text-muted-foreground">示意：累计曲线与区间净现金流。</div>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkflowBPMN() {
  return (
    <div className="space-y-4" data-testid="screen-workflow">
      <SectionHeader title="Workflow / Approvals" subtitle="BPMN 风格审批流：草拟 → 审批 → 复核 → 过账" />
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>流程模板</CardTitle>
          <CardDescription>Capital Call、Distribution、Valuation 等可复用模板</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {["Capital Call 审批", "Distribution 审批", "Valuation 审批"].map((t,i)=>(
              <div key={i} className="rounded-xl border p-3">
                <div className="font-medium">{t}</div>
                <div className="text-muted-foreground">拟稿 → 复核 → 合规 → 财务过账</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PermissionsMatrix() {
  return (
    <div className="space-y-4" data-testid="screen-permissions">
      <SectionHeader title="Permissions / RLS-ABAC" subtitle="按角色 × 资源（Fund/LP/Doc）× 动作（读/写/审批/导出）" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>权限矩阵</CardTitle><CardDescription>示例：合伙人、投资经理、投后、财务、合规、LP</CardDescription></CardHeader>
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">此处呈现可编辑矩阵表格，支持按基金/车辆/文档标签做行级权限（RLS）。</div>
        </CardContent>
      </Card>
    </div>
  );
}

function DocumentVault() {
  return (
    <div className="space-y-4" data-testid="screen-vdr">
      <SectionHeader title="Document Vault (VDR)" subtitle="加密存储、哈希、水印、审计下载" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>文件库</CardTitle><CardDescription>按基金/交易/LP 分类查看与分享</CardDescription></CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-3">
            {["基金文件", "交易尽调", "LP 报表", "法律合同"].map((t,i)=>(
              <div key={i} className="border rounded-xl p-3">
                <div className="font-medium">{t}</div>
                <div className="text-xs text-muted-foreground">支持批量上传/签名 URL/下载即水印</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AuditTrail() {
  return (
    <div className="space-y-4" data-testid="screen-audit">
      <SectionHeader title="Audit Trail" subtitle="不可篡改事件日志：谁在何时对何对象做了什么" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>事件列表</CardTitle><CardDescription>筛选：时间范围 / 用户 / 对象 / 动作</CardDescription></CardHeader>
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">示例：2025‑10‑12 10:24 · ivy · 发布 Capital Call #103 · 生成 PDF · 推送 LP Portal</div>
        </CardContent>
      </Card>
    </div>
  );
}

function IntegrationsBankCustody() {
  return (
    <div className="space-y-4" data-testid="screen-integrations">
      <SectionHeader title="Integrations" subtitle="银行回单 / 托管报表 / ERP 总账 / SFTP" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>对接列表</CardTitle><CardDescription>连接状态、上次同步、错误重试</CardDescription></CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-3">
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
  );
}

function SettingsAdmin() {
  return (
    <div className="space-y-4" data-testid="screen-settings">
      <SectionHeader title="Settings" subtitle="租户、币种与 FX、费率模板、文档模板" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>系统参数</CardTitle><CardDescription>全局配置与模板管理</CardDescription></CardHeader>
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">示例：管理费规则模板、Carry 瀑布模板、PDF/Excel 模板、FX 数据源。</div>
        </CardContent>
      </Card>
    </div>
  );
}

// =============================================================
// Main Shell
// =============================================================
const NAV_ITEMS = [
  { key: "funds", label: "Funds", icon: PiggyBank, comp: FundsOverview },
  { key: "lps", label: "LPs", icon: Users, comp: LPsAndCommitments },
  { key: "pipeline", label: "Pipeline", icon: Building2, comp: DealPipeline },
  { key: "calls", label: "Calls", icon: Wallet, comp: CapitalCalls },
  { key: "dists", label: "Distributions", icon: TrendingUp, comp: Distributions },
  { key: "valuation", label: "Valuation", icon: BarChart3, comp: ValuationKPI },
  { key: "performance", label: "Performance", icon: BarChart3, comp: PerformanceDashboard },
  { key: "reports", label: "Reports/Portal", icon: FileText, comp: ReportsPortal },
  { key: "workflow", label: "Workflow", icon: ClipboardList, comp: WorkflowBPMN },
  { key: "permissions", label: "Permissions", icon: Shield, comp: PermissionsMatrix },
  { key: "vdr", label: "Document Vault", icon: FileText, comp: DocumentVault },
  { key: "audit", label: "Audit", icon: CheckCircle2, comp: AuditTrail },
  { key: "integrations", label: "Integrations", icon: Globe, comp: IntegrationsBankCustody },
  { key: "settings", label: "Settings", icon: Settings2, comp: SettingsAdmin },
] as const;

type NavKey = typeof NAV_ITEMS[number]["key"];

export default function App() {
  const [active, setActive] = useState<NavKey>("funds");
  const ActiveComp: any = useMemo(() => NAV_ITEMS.find(n => n.key===active)?.comp || FundsOverview, [active]);

  useEffect(() => {
    console.log(`[SMOKE] Active screen -> ${active}`);
  }, [active]);

  return (
    <div className="h-full w-full bg-gradient-to-b from-background to-muted/20">
      <header className="sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b">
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
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-12 gap-4">
        <aside className="md:col-span-3 lg:col-span-2">
          <nav className="space-y-1">
            {NAV_ITEMS.map(item => (
              <Button
                key={item.key}
                variant={active===item.key? "default":"ghost"}
                className="w-full justify-start rounded-xl"
                onClick={()=>setActive(item.key)}
                data-testid={`nav-${item.key}`}
              >
                <item.icon className="w-4 h-4 mr-2"/>{item.label}
              </Button>
            ))}
          </nav>
          <div className="mt-4 p-3 rounded-xl border text-xs text-muted-foreground">
            交互说明：左侧切换模块；右上角全局搜索与通知；关键流程（Call/Dist/Valuation）均内置审批/导出与水印分发入口。
          </div>
        </aside>

        <section className="md:col-span-9 lg:col-span-10">
      <SectionHeader title="Permissions / RLS-ABAC" subtitle="按角色 × 资源（Fund/LP/Doc）× 动作（读/写/审批/导出）" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>权限矩阵</CardTitle><CardDescription>示例：合伙人、投资经理、投后、财务、合规、LP</CardDescription></CardHeader>
        <CardContent>
          <div className="rounded-xl border p-3 text-sm text-muted-foreground">此处呈现可编辑矩阵表格，支持按基金/车辆/文档标签做行级权限（RLS）。</div>
        </CardContent>
      </Card>
    </div>
  );
}

function DocumentVault() {
  return (
    <div className="space-y-4">
      <SectionHeader title="Document Vault (VDR)" subtitle="加密存储、哈希、水印、审计下载" />
      <Card className="rounded-2xl">
        <CardHeader><CardTitle>文件库</CardTitle><CardDescription>按基金/交易/LP 分类查看与分享</CardDescription></CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-3">
            {["基金文件", "交易尽调", "LP 报表", "法律合同"].map((t,i)=>(
              <d