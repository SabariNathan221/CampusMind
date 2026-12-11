"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, Download, BarChart3, ChevronDown, ChevronUp, Filter, ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Label } from "@/components/ui/label"

interface Column<T> {
  key: keyof T
  label: string
  sortable?: boolean
  render?: (value: T[keyof T], row: T) => React.ReactNode
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  title?: string
  searchPlaceholder?: string
  onExport?: () => void
  onChart?: () => void
  rowsPerPage?: number
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  title,
  searchPlaceholder = "Search...",
  onExport,
  onChart,
  rowsPerPage = 20,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<keyof T | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [currentPage, setCurrentPage] = useState(1)
  const [activeFilters, setActiveFilters] = useState<Record<string, { min?: number; max?: number; value?: string }>>({})

  const isNumeric = (key: keyof T) => {
    return data.some(row => typeof row[key] === 'number')
  }

  const filteredData = useMemo(() => {
    let result = [...data]

    
    if (search) {
      const searchLower = search.toLowerCase()
      result = result.filter((row) => {
        return Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchLower)
        )
      })
    }

    
    Object.entries(activeFilters).forEach(([key, filter]) => {
      const val = filter as { min?: number; max?: number; value?: string }
      if (val.min !== undefined) result = result.filter(row => (row[key] as number) >= val.min!)
      if (val.max !== undefined) result = result.filter(row => (row[key] as number) <= val.max!)
      if (val.value) result = result.filter(row => String(row[key]).toLowerCase().includes(val.value!.toLowerCase()))
    })

    
    if (sortKey) {
      result.sort((a, b) => {
        const aVal = a[sortKey]
        const bVal = b[sortKey]
        if (aVal < bVal) return sortDir === "asc" ? -1 : 1
        if (aVal > bVal) return sortDir === "asc" ? 1 : -1
        return 0
      })
    }

    return result
  }, [data, search, sortKey, sortDir, activeFilters])

  
  useMemo(() => {
    setCurrentPage(1)
  }, [data, search, sortKey, sortDir, activeFilters])

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    const end = start + rowsPerPage
    return filteredData.slice(start, end)
  }, [filteredData, currentPage, rowsPerPage])

  const totalPages = Math.ceil(filteredData.length / rowsPerPage)

  const handleSort = (key: keyof T) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  return (
    <div className="glass-card rounded-xl p-6">
      {}
      <div className="flex items-center justify-between mb-4">
        {title && <h3 className="text-lg font-semibold text-foreground">{title}</h3>}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9 w-64 bg-secondary/50 border-border/50"
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn("border-border/50", Object.keys(activeFilters).length > 0 && "bg-primary/10 border-primary/30 text-primary")}>
                <Filter className="h-4 w-4 mr-2" />
                {Object.keys(activeFilters).length > 0 ? `Filtered (${Object.keys(activeFilters).length})` : "Filter"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 glass-card border-border/50 p-4" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <h4 className="font-semibold text-sm">Advanced Filters</h4>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px]" onClick={() => setActiveFilters({})}>Clear All</Button>
                </div>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-2 scrollbar-none">
                  {columns.map(col => {
                    const key = String(col.key)
                    const numeric = isNumeric(col.key)
                    
                    if (numeric) {
                      return (
                        <div key={key} className="space-y-2">
                          <Label className="text-[10px] text-muted-foreground uppercase">{col.label} Range</Label>
                          <div className="grid grid-cols-2 gap-2">
                            <Input 
                              type="number" 
                              placeholder="Min" 
                              className="h-8 text-xs bg-secondary/30"
                              value={activeFilters[key]?.min ?? ""}
                              onChange={e => setActiveFilters(prev => ({
                                ...prev,
                                [key]: { ...prev[key], min: e.target.value === "" ? undefined : parseFloat(e.target.value) }
                              }))}
                            />
                            <Input 
                              type="number" 
                              placeholder="Max" 
                              className="h-8 text-xs bg-secondary/30"
                              value={activeFilters[key]?.max ?? ""}
                              onChange={e => setActiveFilters(prev => ({
                                ...prev,
                                [key]: { ...prev[key], max: e.target.value === "" ? undefined : parseFloat(e.target.value) }
                              }))}
                            />
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div key={key} className="space-y-2">
                        <Label className="text-[10px] text-muted-foreground uppercase">Filter {col.label}</Label>
                        <Input 
                          placeholder={`Match ${col.label}...`}
                          className="h-8 text-xs bg-secondary/30"
                          value={activeFilters[key]?.value ?? ""}
                          onChange={e => setActiveFilters(prev => ({
                            ...prev,
                            [key]: { ...prev[key], value: e.target.value }
                          }))}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            </PopoverContent>
          </Popover>
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport} className="border-border/50">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          )}
          {onChart && (
            <Button variant="outline" size="sm" onClick={onChart} className="border-border/50">
              <BarChart3 className="h-4 w-4 mr-2" />
              Generate Chart
            </Button>
          )}
        </div>
      </div>

      {}
      <div className="rounded-lg border border-border/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/30 hover:bg-secondary/30">
              {columns.map((col) => (
                <TableHead
                  key={String(col.key)}
                  className={cn(
                    "text-muted-foreground",
                    col.sortable && "cursor-pointer hover:text-foreground"
                  )}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-2">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      sortDir === "asc" ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">
                  No data found
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, i) => (
                <TableRow key={i} className="hover:bg-secondary/20 transition-colors">
                  {columns.map((col) => (
                    <TableCell key={String(col.key)}>
                      {col.render ? col.render(row[col.key], row) : String(row[col.key])}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {}
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <p>
          Showing {Math.min((currentPage - 1) * rowsPerPage + 1, filteredData.length)} to{" "}
          {Math.min(currentPage * rowsPerPage, filteredData.length)} of {filteredData.length} records
        </p>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-1">
              <span className="font-medium text-foreground">{currentPage}</span>
              <span className="text-muted-foreground">/ {totalPages}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
