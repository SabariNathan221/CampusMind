"use client"

import { Sidebar } from "@/components/dashboard/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { useStore } from "@/lib/data/store"
import { routeQuery } from "@/lib/utils/agent-router"
import { exportToCSV } from "@/lib/utils/csv-export"
import { useToast } from "@/components/ui/toast-provider"
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Send,
  Mic,
  Check,
  ChevronsUpDown,
} from "lucide-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts"
import { useState, useMemo, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { ChartOverlay } from "@/components/ui/chart-overlay"
import type { ChartData } from "@/lib/utils/agent-router"

const tooltipStyle = {
  backgroundColor: "oklch(0.12 0.015 260)",
  border: "1px solid oklch(0.25 0.03 260)",
  borderRadius: "8px",
  color: "white",
}

const DEPTS = ["Computer Science", "Electronics", "Mechanical", "Civil", "Mathematics"]
const DEPT_SHORT: Record<string, string> = { "Computer Science": "CS", "Electronics": "EE", "Mechanical": "ME", "Civil": "CE", "Mathematics": "MA" }

export default function AnalyticsPage() {
  const { students, faculty, courses, attendance, addAuditLog, updateStudent } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState("")
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string; agent?: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [chartOverlay, setChartOverlay] = useState<ChartData | null>(null)
  const [insightModal, setInsightModal] = useState<"remedial" | "enrollment" | "attendance" | null>(null)
  
  const [entityType, setEntityType] = useState<"student" | "faculty" | "overall-students" | "overall-faculty">("student")
  const [personId, setPersonId] = useState("")
  const [chartType, setChartType] = useState("bar")
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("Overall")
  const [searchOpen, setSearchOpen] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  
  const filteredStudents = useMemo(() => {
    if (selectedAcademicYear === "Overall") return students
    const yearNum = parseInt(selectedAcademicYear)
    return students.filter(s => s.year === yearNum)
  }, [students, selectedAcademicYear])

  const handleGenerateChart = () => {
    if (!entityType.startsWith("overall") && !personId) {
      toast("Please select a person first.", "warning")
      return
    }

    let data: any[] = []
    let title = ""

    if (entityType === "student") {
      const student = students.find(s => s.id === personId)
      if (!student) return
      title = `${student.name} (${student.id}) Performance`
      data = [
        { name: "GPA (Normalized)", value: Math.round((student.gpa / 10) * 100) },
        { name: "Attendance %", value: student.attendance },
        { name: "Year Progress", value: student.year * 25 }
      ]
    } else if (entityType === "faculty") {
      const fac = faculty.find(f => f.id === personId)
      if (!fac) return
      title = `${fac.name} (${fac.id}) Workload`
      data = [
        { name: "Subjects Taught", value: fac.subjects.length * 20 },
        { name: "Research Metric", value: 75 },
        { name: "Admin Duty", value: 60 },
        { name: "Mentoring", value: 85 }
      ]
    } else if (entityType === "overall-students") {
      title = `${selectedAcademicYear} Departmental Performance Index`
      data = DEPTS.map(dept => {
        const dStudents = filteredStudents.filter(s => s.department === dept)
        const avgGpa = dStudents.length > 0 ? (dStudents.reduce((a, b) => a + b.gpa, 0) / dStudents.length) : 0
        return { name: DEPT_SHORT[dept] || dept, value: Math.round(avgGpa * 10), count: dStudents.length }
      })
    } else {
      title = `Faculty Distribution & Metrics`
      data = DEPTS.map(dept => {
        const dFaculty = faculty.filter(f => f.department === dept)
        return { name: DEPT_SHORT[dept] || dept, value: dFaculty.length * 10, workload: 60 + dFaculty.length * 5 }
      })
    }

    setChartOverlay({
      type: chartType as "bar",
      data,
      xKey: "name",
      yKeys: ["value"],
      title
    })
  }

  
  const passRateData = useMemo(() =>
    DEPTS.map(dept => {
      const deptStudents = filteredStudents.filter(s => s.department === dept)
      const passRate = deptStudents.length > 0 ? Math.round(deptStudents.filter(s => s.gpa >= 5).length / deptStudents.length * 100) : 0
      const avgGpa = deptStudents.length > 0 ? (deptStudents.reduce((s, x) => s + x.gpa, 0) / deptStudents.length) : 0
      const facultyCount = faculty.filter(f => f.department === dept).length
      return { 
        department: DEPT_SHORT[dept] || dept, 
        rate: passRate, 
        Pass: passRate,
        Gpa: Math.round(avgGpa * 10),
        Efficiency: 70 + (facultyCount * 2)
      }
    }), [filteredStudents, faculty])

  const gpaDistribution = useMemo(() => {
    const ranges = [
      { range: "<5", min: 0, max: 4.99 },
      { range: "5–6", min: 5, max: 5.99 },
      { range: "6–7", min: 6, max: 6.99 },
      { range: "7–8", min: 7, max: 7.99 },
      { range: "8–9", min: 8, max: 8.99 },
      { range: ">9", min: 9, max: 10 },
    ]
    return ranges.map(r => ({
      range: r.range,
      count: filteredStudents.filter(s => s.gpa >= r.min && s.gpa <= r.max).length,
    }))
  }, [filteredStudents])

  const enrollmentTrends = useMemo(() => [
    { year: "2021", cs: Math.round(filteredStudents.filter(s => s.department === "Computer Science" && s.joinYear <= 2021).length * 0.45), ee: 180, me: 200, ce: 150 },
    { year: "2022", cs: Math.round(filteredStudents.filter(s => s.department === "Computer Science" && s.joinYear <= 2022).length * 0.60), ee: 190, me: 210, ce: 160 },
    { year: "2023", cs: Math.round(filteredStudents.filter(s => s.department === "Computer Science" && s.joinYear <= 2023).length * 0.75), ee: 200, me: 220, ce: 170 },
    { year: "2024", cs: Math.round(filteredStudents.filter(s => s.department === "Computer Science" && s.joinYear <= 2024).length * 0.90), ee: 220, me: 240, ce: 180 },
    { year: "2025", cs: filteredStudents.filter(s => s.department === "Computer Science").length, ee: 240, me: 250, ce: 190 },
  ], [filteredStudents])

  const attendanceHeatmap = [
    { day: "Mon", week1: 92, week2: 88, week3: 95, week4: 90 },
    { day: "Tue", week1: 88, week2: 91, week3: 87, week4: 93 },
    { day: "Wed", week1: 85, week2: 82, week3: 89, week4: 86 },
    { day: "Thu", week1: 90, week2: 94, week3: 91, week4: 88 },
    { day: "Fri", week1: 78, week2: 75, week3: 80, week4: 76 },
  ]

  const facultyWorkload = [
    { subject: "Teaching", A: Math.round(85 + faculty.filter(f => f.subjects.length > 3).length * 0.1), B: 90, fullMark: 100 },
    { subject: "Research", A: 70, B: 65, fullMark: 100 },
    { subject: "Admin", A: 60, B: 75, fullMark: 100 },
    { subject: "Mentoring", A: 80, B: 70, fullMark: 100 },
    { subject: "Publications", A: 55, B: 80, fullMark: 100 },
  ]

  const avgAttendance = useMemo(() =>
    filteredStudents.length > 0 ? (filteredStudents.reduce((s, x) => s + x.attendance, 0) / filteredStudents.length).toFixed(1) : "N/A"
  , [filteredStudents])

  const lowAttendancePct = useMemo(() =>
    filteredStudents.length > 0 ? (filteredStudents.filter(s => s.attendance < 75).length / filteredStudents.length * 100).toFixed(1) : "0"
  , [filteredStudents])

  const csEnrollmentChange = useMemo(() => {
    const csCount = filteredStudents.filter(s => s.department === "Computer Science").length
    return Math.round(csCount / Math.max(1, filteredStudents.filter(s => s.department === "Electronics").length) * 100 - 100)
  }, [filteredStudents])

  const highestGPA = useMemo(() => 
    filteredStudents.length > 0 ? Math.max(...filteredStudents.map(s => s.gpa)).toFixed(2) : "0.00"
  , [filteredStudents])

  const topPerformer = useMemo(() => {
    if (filteredStudents.length === 0) return "N/A"
    const top = [...filteredStudents].sort((a, b) => b.gpa - a.gpa)[0]
    return top ? top.name : "N/A"
  }, [filteredStudents])

  const insights = useMemo(() => [
    {
      type: "warning",
      title: "High Failure Rate",
      message: `Mathematics has the highest failure rate at ${(100 - (passRateData.find(d => d.department === "MA")?.rate ?? 75)).toFixed(0)}%. Consider remedial sessions.`,
      action: "Schedule Remedial",
      onClick: () => setInsightModal("remedial"),
    },
    {
      type: "info",
      title: "Enrollment Surge",
      message: `Computer Science enrollment is ${csEnrollmentChange > 0 ? `up ${csEnrollmentChange}%` : "stable"} compared to Electronics. May need additional faculty.`,
      action: "View Analysis",
      onClick: () => setInsightModal("enrollment"),
    },
    {
      type: "success",
      title: `${selectedAcademicYear} Academic Leaders`,
      message: `${topPerformer} is the top performer with a GPA of ${highestGPA}. Overall batch average is ${avgAttendance}% attendance and stable metrics.`,
      action: "Congratulate",
      onClick: () => toast(`Congratulated ${topPerformer}!`, "success"),
    },
  ], [passRateData, csEnrollmentChange, avgAttendance, lowAttendancePct])

  const handleSend = async () => {
    if (!query.trim()) return
    const q = query
    setMessages(prev => [...prev, { role: "user", content: q }])
    setQuery("")
    setLoading(true)
    try {
      const yearContext = selectedAcademicYear === "Overall" ? "the entire university" : `${selectedAcademicYear} year students`
      const entityContext = entityType.startsWith("overall") ? `overall ${entityType.split('-')[1]}` : entityType
      const result = await routeQuery(
        `[CONTEXT: Analysis for ${yearContext}, Metric: Highest GPA, View: ${entityContext}] ${q}`,
        { students: filteredStudents, faculty, courses, attendance }
      )
      setMessages(prev => [...prev, { role: "assistant", content: result.response, agent: result.agent }])
      if (result.chartData) setChartOverlay(result.chartData)

      
      if (result.mutation?.type === "update_student") {
        const { id, name, field, value } = result.mutation.payload as { id: string; name: string; field: string; value: string | number }
        updateStudent(id, { [field]: value })
        addAuditLog({
          action: "AI Updated Student Record",
          description: `AI updated ${field} to "${value}" for ${name}`,
          agent: "Analytics Agent",
          user: "Admin",
          type: "update",
          iconName: "Edit",
        })
        toast(`✅ Updated ${field} for ${name} to "${value}"`, "success")
      }
      
      
      addAuditLog({
        action: "Analytics Query Executed",
        description: `User queried the Analytics Agent: "${q}"\n\nResponse:\n${result.response}`,
        agent: "Analytics Agent",
        user: "Admin",
        type: "analytics",
        iconName: "BarChart3"
      })
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "Error connecting to AI service.", agent: "System" }])
    } finally {
      setLoading(false)
    }
  }


  const stats = [
    { label: "Total Students", value: filteredStudents.length, color: "text-primary" },
    { label: "Highest GPA", value: highestGPA, color: "text-emerald-400" },
    { label: "Top Performer", value: topPerformer, color: "text-amber-400" },
    { label: "At Risk (Att<75%)", value: filteredStudents.filter(s => s.attendance < 75).length, color: "text-red-400" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {chartOverlay && <ChartOverlay chartData={chartOverlay} onClose={() => setChartOverlay(null)} />}
      <Sidebar />
      <main className="ml-64 min-h-screen">
        {}
        <header className="glass-card border-b border-border/50 px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent/20 glow-red">
              <BarChart3 className="h-7 w-7 text-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Analytics & Insights Agent</h1>
              <p className="text-muted-foreground">Generate data-driven insights, visualizations, and AI-powered recommendations.</p>
            </div>
          </div>
        </header>

        {}
        <div className="px-8 pt-6 space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {["Overall", "1", "2", "3", "4"].map((year) => (
              <button
                key={year}
                onClick={() => setSelectedAcademicYear(year)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                  selectedAcademicYear === year
                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                    : "bg-secondary/50 text-muted-foreground border-border/50 hover:border-primary/50 hover:text-primary"
                )}
              >
                {year === "Overall" ? "Overall View" : `${year}${year === "1" ? "st" : year === "2" ? "nd" : year === "3" ? "rd" : "th"} Year`}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-4">
            {stats.map(s => (
              <div key={s.label} className="glass-card rounded-xl p-4">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {}
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {}
            <div className="lg:col-span-2 space-y-6">
              {}
              <div className="glass-card rounded-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <RadarChart className="h-24 w-24" data={[]} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Departmental Performance Matrix
                </h3>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={passRateData}>
                      <PolarGrid stroke="rgba(255,255,255,0.05)" />
                      <PolarAngleAxis dataKey="department" tick={{ fill: "oklch(0.5 0.05 260)", fontSize: 13 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Radar
                        name="Pass Rate %"
                        dataKey="rate"
                        stroke="oklch(0.65 0.25 260)"
                        fill="oklch(0.65 0.25 260)"
                        fillOpacity={0.3}
                        strokeWidth={3}
                      />
                      <Radar
                        name="Avg GPA (Index)"
                        dataKey="Gpa"
                        stroke="oklch(0.7 0.2 150)"
                        fill="oklch(0.7 0.2 150)"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                       <Radar
                        name="Staff-Student ROI"
                        dataKey="Efficiency"
                        stroke="oklch(0.7 0.2 30)"
                        fill="oklch(0.7 0.2 30)"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="glass-card rounded-xl p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Custom Graph Generator</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Entity Type</label>
                      <select 
                        value={entityType} 
                        onChange={e => {
                          setEntityType(e.target.value as "student" | "faculty" | "overall-students" | "overall-faculty")
                          setPersonId("")
                        }} 
                        className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="overall-students">Overall Students (Dept Analysis)</option>
                        <option value="overall-faculty">Overall Faculty (Workload Analysis)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Chart Type</label>
                      <select 
                        value={chartType} 
                        onChange={e => setChartType(e.target.value)} 
                        className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                      >
                        <option value="bar">Bar Chart</option>
                        <option value="grouped-bar">Grouped Bar Chart</option>
                        <option value="stacked-bar">Stacked Bar Chart</option>
                        <option value="vertical-bar">Vertical Bar Chart</option>
                        <option value="line">Line Chart</option>
                        <option value="dashed-line">Dashed Line Chart</option>
                        <option value="step-line">Step Line Chart</option>
                        <option value="area">Area Chart</option>
                        <option value="stacked-area">Stacked Area Chart</option>
                        <option value="percent-area">Percent Area Chart</option>
                        <option value="pie">Pie Chart</option>
                        <option value="donut">Donut Chart</option>
                        <option value="half-donut">Half Donut Chart</option>
                        <option value="radar">Radar Chart</option>
                        <option value="scatter">Scatter Chart</option>
                        <option value="heatmap">Heatmap</option>
                        <option value="kpi">KPI Cards</option>
                        <option value="composed">Composed Chart</option>
                      </select>
                    </div>
                  </div>

                  {!entityType.startsWith("overall") && (
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Select Specific {entityType === "student" ? "Student" : "Faculty"}</label>
                      <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={searchOpen}
                          className="w-full justify-between bg-secondary/50 border-border/50 hover:bg-secondary hover:text-foreground font-normal"
                        >
                          {personId
                            ? entityType === "student" 
                                ? `${personId} — ${students.find(s => s.id === personId)?.name}` 
                                : `${personId} — ${faculty.find(f => f.id === personId)?.name}`
                            : `Search ${entityType}...`}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0 border-border/50 glass-card">
                        <Command className="bg-transparent">
                          <CommandInput placeholder={`Search ${entityType}...`} className="h-9 border-none outline-none ring-0 shadow-none text-foreground" />
                          <CommandList>
                            <CommandEmpty className="text-muted-foreground">No {entityType} found.</CommandEmpty>
                            <CommandGroup>
                              {(entityType === "student" ? students : faculty).map((person) => (
                                <CommandItem
                                  key={person.id}
                                  value={`${person.id} ${person.name}`}
                                  onSelect={() => {
                                    setPersonId(person.id)
                                    setSearchOpen(false)
                                  }}
                                  className="text-foreground hover:bg-secondary/50 cursor-pointer"
                                >
                                  {person.id} — {person.name}
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      personId === person.id ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  )}
                  
                  <div className="pt-4 border-t border-border/30 mt-4">
                    <Button 
                      onClick={handleGenerateChart} 
                      className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-6 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <BarChart3 className="h-5 w-5 mr-3" />
                      Generate {entityType.includes('students') ? 'Batch Performance' : (entityType.includes('faculty') ? 'Workload' : (entityType === "student" ? "Detailed Student" : "Faculty"))} Analytics
                    </Button>
                  </div>
                </div>
              </div>

              {}
              <div className="mt-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20 glow-blue">
                    <Lightbulb className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">Strategic AI Recommendations</h3>
                    <p className="text-sm text-muted-foreground">Driven by {selectedAcademicYear} performance data</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights.map((insight, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-xl border p-5 transition-all hover:bg-secondary/30 cursor-pointer shadow-sm",
                        insight.type === "warning" && "border-yellow-500/30 bg-yellow-500/5 hover:border-yellow-500/50",
                        insight.type === "info" && "border-primary/30 bg-primary/5 hover:border-primary/50",
                        insight.type === "success" && "border-green-500/30 bg-green-500/5 hover:border-green-500/50"
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn("p-2 rounded-lg",
                           insight.type === "warning" ? "bg-yellow-500/10" : 
                           insight.type === "info" ? "bg-primary/10" : "bg-green-500/10"
                        )}>
                          {insight.type === "warning" && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                          {insight.type === "info" && <TrendingUp className="h-5 w-5 text-primary" />}
                          {insight.type === "success" && <TrendingUp className="h-5 w-5 text-green-500" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-base font-semibold text-foreground">{insight.title}</p>
                          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                            {selectedAcademicYear !== "Overall" ? `For ${selectedAcademicYear}${selectedAcademicYear === "1" ? "st" : selectedAcademicYear === "2" ? "nd" : selectedAcademicYear === "3" ? "rd" : "th"} Year: ` : ""}
                            {insight.message}
                          </p>
                          <button
                            onClick={insight.onClick}
                            className={cn("mt-4 text-sm font-medium flex items-center gap-1 group",
                              insight.type === "warning" && "text-yellow-400",
                              insight.type === "info" && "text-primary",
                              insight.type === "success" && "text-green-400",
                            )}
                          >
                            {insight.action} 
                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {}
            <div className="lg:col-span-1">
              <div className="glass-card rounded-xl p-6 h-full flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20">
                    <BarChart3 className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Analytics Assistant</h3>
                    <p className="text-xs text-muted-foreground">Ask for insights</p>
                  </div>
                </div>

                {}
                <div className="flex-1 min-h-[400px] overflow-y-auto space-y-3 mb-4 pr-1">
                  {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-sm text-muted-foreground text-center">Ask me to analyze {selectedAcademicYear} data...</p>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <div key={i} className={cn("rounded-lg p-3 text-sm",
                        msg.role === "user" ? "bg-accent/20 text-foreground ml-6" : "bg-secondary/50 text-foreground mr-6"
                      )}>
                        {msg.role === "assistant" && msg.agent && (
                          <p className="text-xs font-medium text-accent mb-1">🤖 {msg.agent}</p>
                        )}
                        <div className="whitespace-pre-wrap text-xs leading-relaxed">{msg.content}</div>
                      </div>
                    ))
                  )}
                  {loading && (
                    <div className="bg-secondary/50 rounded-lg p-3 mr-6">
                      <div className="flex gap-1">
                        {[0,150,300].map(d => <span key={d} className="h-2 w-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                      placeholder="Ask for analytics..."
                      className="bg-secondary/50 border-border/50 pr-10"
                    />
                    <button className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-accent transition-colors">
                      <Mic className="h-4 w-4" />
                    </button>
                  </div>
                  <Button onClick={handleSend} className="bg-accent hover:bg-accent/90">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Try asking:</p>
                  {[
                    `Show ${selectedAcademicYear} Highest GPA`,
                    `Department Performance Index`, 
                    "Faculty workload density", 
                    "Top 5 performers across departments"
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setQuery(suggestion)}
                      className="block w-full text-left rounded-lg border border-border/50 bg-secondary/30 px-3 py-2 text-xs text-muted-foreground transition-all hover:border-accent/50 hover:text-accent"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {}
      <Modal open={insightModal === "remedial"} onClose={() => setInsightModal(null)} title="Schedule Remedial Sessions" size="md">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Courses with highest failure rates that need remedial sessions:</p>
          {passRateData.sort((a, b) => a.rate - b.rate).slice(0, 3).map((d, i) => (
            <div key={d.department} className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/20 p-4">
              <div>
                <p className="text-sm font-medium text-foreground">{d.department} Department</p>
                <p className="text-xs text-muted-foreground">Pass rate: {d.rate}%</p>
              </div>
              <span className={cn("text-sm font-bold", d.rate < 80 ? "text-red-400" : "text-yellow-400")}>Failure: {100 - d.rate}%</span>
            </div>
          ))}
          <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4">
            <p className="text-sm font-medium text-yellow-400">💡 Recommendation</p>
            <p className="text-xs text-muted-foreground mt-1">Schedule weekend remedial classes for Mathematics and Civil Engineering departments. Assign senior faculty for mentoring sessions.</p>
          </div>
          <button onClick={() => setInsightModal(null)} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors">Close</button>
        </div>
      </Modal>

      <Modal open={insightModal === "enrollment"} onClose={() => setInsightModal(null)} title="Enrollment Analysis" size="md">
        <div className="space-y-4">
          {DEPTS.map(dept => {
            const count = students.filter(s => s.department === dept).length
            return (
              <div key={dept} className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/20 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">{dept}</p>
                  <p className="text-xs text-muted-foreground">{DEPT_SHORT[dept]} Department</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary">{count}</p>
                  <p className="text-xs text-muted-foreground">students</p>
                </div>
              </div>
            )
          })}
          <button onClick={() => setInsightModal(null)} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors">Close</button>
        </div>
      </Modal>

      <Modal open={insightModal === "attendance"} onClose={() => setInsightModal(null)} title="Attendance Details" size="md">
        <div className="space-y-4">
          {[
            { label: "Overall Average", value: `${avgAttendance}%`, color: "text-green-400" },
            { label: "Students Below 75%", value: filteredStudents.filter(s => s.attendance < 75).length, color: "text-red-400" },
            { label: "Students Above 90%", value: filteredStudents.filter(s => s.attendance >= 90).length, color: "text-green-500" },
            { label: "Critical (< 65%)", value: filteredStudents.filter(s => s.attendance < 65).length, color: "text-red-600" },
          ].map(stat => (
            <div key={stat.label} className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/20 p-4">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <span className={`text-xl font-bold ${stat.color}`}>{stat.value}</span>
            </div>
          ))}
          <button onClick={() => setInsightModal(null)} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors">Close</button>
        </div>
      </Modal>

      {}
      <svg width="0" height="0" className="absolute">
        <defs>
          <pattern id="diagonal-stripe" patternUnits="userSpaceOnUse" width="10" height="10">
            <path d="M-1,1 l2,-2 M0,10 l10,-10 M9,11 l2,-2" stroke="white" strokeWidth="1" opacity="0.1" />
          </pattern>
          <pattern id="dots" patternUnits="userSpaceOnUse" x="0" y="0" width="10" height="10">
             <circle cx="2" cy="2" r="1" fill="white" opacity="0.1" />
          </pattern>
          <linearGradient id="primary-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="oklch(0.65 0.25 260)" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="oklch(0.65 0.25 260)" stopOpacity={0}/>
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
