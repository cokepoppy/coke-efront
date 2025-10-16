import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

export function Pagination({
  total = 0,
  page = 1,
  pageSize = 10,
  pageSizeOptions = [6, 8, 10, 20, 50],
  onPageChange,
  onPageSizeChange,
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="flex items-center justify-between text-xs text-gray-600">
      <div>共 {total} 条 · 第 {page} / {pages} 页</div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <span>每页</span>
          <Select value={String(pageSize)} onValueChange={(v)=> onPageSizeChange?.(Number(v))}>
            <SelectTrigger className="h-7 w-[70px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map(n => (
                <SelectItem key={n} value={String(n)}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-x-2">
          <Button variant="outline" onClick={()=> onPageChange?.(Math.max(1, page-1))}>上一页</Button>
          <Button variant="outline" onClick={()=> onPageChange?.(Math.min(pages, page+1))}>下一页</Button>
        </div>
      </div>
    </div>
  )
}

