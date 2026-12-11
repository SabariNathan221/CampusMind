"use client"

import { useState, useMemo } from "react"
import { AgentWorkspace } from "@/components/agents/agent-workspace"
import { DataTable } from "@/components/agents/data-table"
import { Modal } from "@/components/ui/modal"
import { ChartModal } from "@/components/ui/chart-modal"
import { useStore } from "@/lib/data/store"
import { exportToCSV } from "@/lib/utils/csv-export"
import { useToast } from "@/components/ui/toast-provider"
import { routeQuery } from "@/lib/utils/agent-router"
import { ClipboardCheck, UserCheck, FileText, AlertTriangle, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

const suggestedQueries = [
  "Show attendance for students below 75%",
  "List students with attendance below 75%",
  "Generate attendance trends chart",
  "Record attendance for CS202 today",
]

const STATUS_OPTIONS = ["Present", "Absent", "OD"] as const

function RecordAttendanceModal({ students, courses, onClose, onSubmit }: {
  students: { id: string; name: string; department: string }[]
  courses: { code: string; name: string }[]
  onClose: () => void
  onSubmit: (data: { studentId: string; studentName: string; course: string; courseCode: string; date: string; status: "Present" | "Absent" | "OD"; totalClasses: number; attended: number; percentage: number }) => void
}) {
  const [studentId, setStudentId] = useState("")
  const [courseCode, setCourseCode] = useState(courses[0]?.code || "")
  const [status, setStatus] = useState<"Present" | "Absent" | "OD">("Present")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const student = students.find(s => s.id === studentId)
  const course = courses.find(c => c.code === courseCode)

  const handleSubmit = () => {
    if (!student || !course) return
    onSubmit({
      studentId: student.id,
      studentName: student.name,
      course: course.name,
      courseCode: course.code,
      date,
      status,
      totalClasses: 45,
      attended: status === "Present" ? 40 : 35,
      percentage: status === "Present" ? 89 : 78,
    })
    onClose()
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Student *</label>
          <select value={studentId} onChange={e => setStudentId(e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
            <option value="">Select student...</option>
            {students.slice(0, 50).map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Course *</label>
          <select value={courseCode} onChange={e => setCourseCode(e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
            {courses.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Status *</label>
          <div className="flex gap-2">
            {STATUS_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={cn(
                  "rounded-lg border border-border/50 px-4 py-2 text-sm font-medium transition-colors outline-none",
                  status === value
                    ? value === "Present" ? "bg-green-500/20 text-green-400 border-green-500/50" :
                      value === "Absent" ? "bg-red-500/20 text-red-400 border-red-500/50" :
                      value === "OD" && "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
                    : "bg-transparent text-muted-foreground hover:bg-secondary/50",
                  status === value && "ring-2 ring-primary/20"
                )}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
        <button onClick={handleSubmit} disabled={!studentId || !courseCode} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 transition-colors">Record Attendance</button>
      </div>
    </div>
  )
}

export default function AttendanceAgentPage() {
  const { attendance, students, courses, faculty, recordAttendance } = useStore()
  const { toast } = useToast()
  const [modalType, setModalType] = useState<"record" | "report" | null>(null)
  const [chartOpen, setChartOpen] = useState(false)

  const displayData = useMemo(() => {
    return attendance
  }, [attendance])

  
  const trendData = useMemo(() => {
    const weeks = ["Week 1","Week 2","Week 3","Week 4","Week 5","Week 6"]
    return weeks.map((w, i) => ({
      label: w,
      value: Math.round(75 + (attendance.length > 0 ? (attendance.slice(0, 50).reduce((s, a) => s + a.percentage, 0) / Math.max(attendance.slice(0, 50).length, 1)) - 75 : 0) + (i * 2.1) - 5),
      Attendance: Math.min(100, Math.round(78 + i * 1.5)),
    }))
  }, [attendance])

  const actions = [
    { label: "Record Attendance", icon: UserCheck, onClick: () => setModalType("record") },
    { label: "View Attendance Report", icon: FileText, onClick: () => setModalType("report") },
    { label: "Generate Attendance Trend Chart", icon: BarChart3, onClick: () => setChartOpen(true) },
  ]

  const columns = [
    { key: "studentId" as const, label: "Student ID", sortable: true },
    { key: "studentName" as const, label: "Student Name", sortable: true },
    { key: "course" as const, label: "Course", sortable: true },
    { key: "totalClasses" as const, label: "Total Classes", sortable: true },
    { key: "attended" as const, label: "Attended", sortable: true },
    {
      key: "percentage" as const,
      label: "Attendance %",
      sortable: true,
      render: (value: unknown) => (
        <div className="flex items-center gap-2">
          <div className="h-2 w-20 rounded-full bg-secondary overflow-hidden">
            <div className={cn("h-full rounded-full", Number(value) >= 90 ? "bg-green-500" : Number(value) >= 75 ? "bg-primary" : Number(value) >= 65 ? "bg-yellow-500" : "bg-red-400")} style={{ width: `${value}%` }} />
          </div>
          <span className={cn("font-medium text-sm", Number(value) >= 90 ? "text-green-500" : Number(value) >= 75 ? "text-primary" : Number(value) >= 65 ? "text-yellow-500" : "text-red-400")}>
            {String(value)}%
          </span>
        </div>
      ),
    },
    {
      key: "status" as const,
      label: "Status",
      sortable: true,
      render: (value: unknown) => (
        <span className={cn("rounded-full px-2 py-1 text-xs font-medium",
          value === "Present" && "bg-green-500/20 text-green-400",
          value === "Absent" && "bg-red-500/20 text-red-400",
          value === "Late" && "bg-yellow-500/20 text-yellow-400"
        )}>
          {String(value)}
        </span>
      ),
    },
  ]

  const handleChat = (query: string) => routeQuery(query, { students, faculty, courses, attendance })

  return (
    <>
      <AgentWorkspace
        title="Attendance Agent"
        description="Track and analyze student attendance patterns, generate reports, and identify at-risk students."
        icon={ClipboardCheck}
        actions={actions}
        suggestedQueries={suggestedQueries}
        variant="blue"
        onQuery={handleChat}
      >
        <div>
          <DataTable
            title="Attendance Records"
            data={displayData}
            columns={columns}
            searchPlaceholder="Search attendance records..."
            onExport={() => {
              exportToCSV(displayData.map(a => ({
                "Student ID": a.studentId, "Name": a.studentName, "Course": a.course,
                "Total Classes": a.totalClasses, "Attended": a.attended, "Attendance %": a.percentage, "Status": a.status,
              })), "attendance.csv")
              toast("Downloaded attendance.csv", "success")
            }}
            onChart={() => setChartOpen(true)}
          />
        </div>
      </AgentWorkspace>

      <Modal open={modalType === "record"} onClose={() => setModalType(null)} title="Record Attendance" size="md">
        <RecordAttendanceModal
          students={students}
          courses={courses}
          onClose={() => setModalType(null)}
          onSubmit={(data) => { recordAttendance(data); toast(`Attendance recorded for ${data.studentName}`, "success") }}
        />
      </Modal>

      <Modal open={modalType === "report"} onClose={() => setModalType(null)} title="Attendance Report Summary" size="md">
        <div className="space-y-4">
          {[
            { label: "Total Records", value: attendance.length, color: "text-primary" },
            { label: "Average Attendance", value: `${(attendance.reduce((s, a) => s + a.percentage, 0) / Math.max(attendance.length, 1)).toFixed(1)}%`, color: "text-green-400" },
            { label: "Below 75% (At Risk)", value: attendance.filter(a => a.percentage < 75).length, color: "text-red-400" },
            { label: "Excellent (≥ 90%)", value: attendance.filter(a => a.percentage >= 90).length, color: "text-green-500" },
            { label: "Good (75–90%)", value: attendance.filter(a => a.percentage >= 75 && a.percentage < 90).length, color: "text-yellow-400" },
          ].map(stat => (
            <div key={stat.label} className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/20 p-4">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <span className={`text-xl font-bold ${stat.color}`}>{stat.value}</span>
            </div>
          ))}
          <button onClick={() => setModalType(null)} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors mt-4">Close</button>
        </div>
      </Modal>

      <ChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        title="Attendance Trend Chart"
        chartType="area"
        data={trendData}
        xKey="label"
        yKey="Attendance"
      />
    </>
  )
}
