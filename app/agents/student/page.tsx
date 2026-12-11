"use client"

import { useState, useMemo, useRef } from "react"
import { AgentWorkspace } from "@/components/agents/agent-workspace"
import { DataTable } from "@/components/agents/data-table"
import { Modal } from "@/components/ui/modal"
import { ChartModal } from "@/components/ui/chart-modal"
import { useStore } from "@/lib/data/store"
import { exportToCSV } from "@/lib/utils/csv-export"
import { useToast } from "@/components/ui/toast-provider"
import { routeQuery } from "@/lib/utils/agent-router"
import {
  Users,
  UserPlus,
  Edit,
  Trash2,
  Eye,
  Filter,
  Download,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Student } from "@/lib/data/students"

const suggestedQueries = [
  "Enroll Rahul Sharma in Computer Science",
  "Show final year students with GPA above 8",
  "Generate GPA distribution chart",
  "List students who joined last semester",
]

const departments = ["Computer Science","Electronics","Mechanical","Civil","Mathematics","Physics","Chemistry","Biotechnology","Information Technology","Electrical"]

type ModalType = "enroll" | "update" | "delete" | "filter" | "chart" | null


function EnrollModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (s: Omit<Student, "id">) => void }) {
  const [form, setForm] = useState({ name: "", department: "Computer Science", year: 1, gpa: 7.5, attendance: 85, email: "", phone: "", joinYear: 2025 })
  const set = (k: string, v: unknown) => setForm(prev => ({ ...prev, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Full Name *</label>
          <input value={form.name} onChange={e => set("name", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" placeholder="e.g. Rahul Sharma" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Department *</label>
          <select value={form.department} onChange={e => set("department", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Year *</label>
          <select value={form.year} onChange={e => set("year", Number(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
            {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">GPA (0–10)</label>
          <input type="number" min="0" max="10" step="0.1" value={form.gpa} onChange={e => set("gpa", parseFloat(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Attendance %</label>
          <input type="number" min="0" max="100" value={form.attendance} onChange={e => set("attendance", parseInt(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Email</label>
          <input value={form.email} onChange={e => set("email", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" placeholder="student@campus.edu" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Phone</label>
          <input value={form.phone} onChange={e => set("phone", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" placeholder="9800000000" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Join Year</label>
          <input type="number" value={form.joinYear} onChange={e => set("joinYear", parseInt(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" />
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
        <button
          onClick={() => { if (form.name.trim()) { onSubmit(form); onClose() } }}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
        >
          Enroll Student
        </button>
      </div>
    </div>
  )
}


function UpdateModal({ students, onClose, onSubmit }: { students: Student[]; onClose: () => void; onSubmit: (id: string, updates: Partial<Student>) => void }) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Student | null>(null)
  const [form, setForm] = useState<Partial<Student>>({})
  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.id.toLowerCase().includes(search.toLowerCase())).slice(0, 8)

  const set = (k: string, v: unknown) => setForm(prev => ({ ...prev, [k]: v }))

  if (selected) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/30">
          <div>
            <p className="text-sm font-medium text-foreground">{selected.name}</p>
            <p className="text-xs text-muted-foreground">{selected.id} — {selected.department}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-muted-foreground mb-1">GPA</label>
            <input type="number" step="0.1" min="0" max="10" defaultValue={selected.gpa} onChange={e => set("gpa", parseFloat(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Attendance %</label>
            <input type="number" min="0" max="100" defaultValue={selected.attendance} onChange={e => set("attendance", parseInt(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Year</label>
            <select defaultValue={selected.year} onChange={e => set("year", Number(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
              {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button onClick={() => setSelected(null)} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Back</button>
          <button onClick={() => { onSubmit(selected.id, form); onClose() }} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors">Save Changes</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or ID..." className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" autoFocus />
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {filtered.map(s => (
          <button key={s.id} onClick={() => setSelected(s)} className="w-full rounded-lg border border-border/50 bg-secondary/20 px-4 py-3 text-left hover:border-primary/40 hover:bg-primary/5 transition-all">
            <p className="text-sm font-medium text-foreground">{s.name}</p>
            <p className="text-xs text-muted-foreground">{s.id} — {s.department}, Year {s.year}, GPA: {s.gpa}</p>
          </button>
        ))}
        {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">No students found</p>}
      </div>
      <div className="flex justify-end"><button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button></div>
    </div>
  )
}


function DeleteModal({ students, onClose, onSubmit }: { students: Student[]; onClose: () => void; onSubmit: (id: string) => void }) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Student | null>(null)
  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.id.toLowerCase().includes(search.toLowerCase())).slice(0, 8)

  if (selected) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4">
          <p className="text-sm font-medium text-red-400">⚠️ Confirm Deletion</p>
          <p className="text-sm text-muted-foreground mt-1">Are you sure you want to delete <strong className="text-foreground">{selected.name}</strong> ({selected.id})?</p>
          <p className="text-xs text-red-400 mt-2">This action cannot be undone.</p>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setSelected(null)} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Back</button>
          <button onClick={() => { onSubmit(selected.id); onClose() }} className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors">Delete Student</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student to delete..." className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50" autoFocus />
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {filtered.map(s => (
          <button key={s.id} onClick={() => setSelected(s)} className="w-full rounded-lg border border-border/50 bg-secondary/20 px-4 py-3 text-left hover:border-red-500/40 hover:bg-red-500/5 transition-all">
            <p className="text-sm font-medium text-foreground">{s.name}</p>
            <p className="text-xs text-muted-foreground">{s.id} — {s.department}, Year {s.year}</p>
          </button>
        ))}
        {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">No students found</p>}
      </div>
      <div className="flex justify-end"><button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button></div>
    </div>
  )
}



export default function StudentAgentPage() {
  const { students, addStudent, updateStudent, deleteStudent, addAuditLog } = useStore()
  const { toast } = useToast()
  const [activeModal, setActiveModal] = useState<ModalType>(null)
  const [chartOpen, setChartOpen] = useState(false)
  const tableRef = useRef<HTMLDivElement>(null)

  const displayData = useMemo(() => {
    return students
  }, [students])

  
  const gpaChartData = useMemo(() => {
    const ranges = [
      { label: "<5", min: 0, max: 4.99 },
      { label: "5–6", min: 5, max: 5.99 },
      { label: "6–7", min: 6, max: 6.99 },
      { label: "7–8", min: 7, max: 7.99 },
      { label: "8–9", min: 8, max: 8.99 },
      { label: ">9", min: 9, max: 10 },
    ]
    return ranges.map(r => ({
      label: r.label,
      value: students.filter(s => s.gpa >= r.min && s.gpa <= r.max).length,
      Students: students.filter(s => s.gpa >= r.min && s.gpa <= r.max).length,
    }))
  }, [students])

  const actions = [
    {
      label: "Enroll Student",
      icon: UserPlus,
      onClick: () => setActiveModal("enroll"),
    },
    {
      label: "Update Student Record",
      icon: Edit,
      onClick: () => setActiveModal("update"),
    },
    {
      label: "Delete Student",
      icon: Trash2,
      onClick: () => setActiveModal("delete"),
    },
    {
      label: "View Students",
      icon: Eye,
      onClick: () => tableRef.current?.scrollIntoView({ behavior: "smooth" }),
    },
    {
      label: "Export Data as CSV",
      icon: Download,
      onClick: () => {
        exportToCSV(displayData.map(s => ({
          "Student ID": s.id, "Name": s.name, "Department": s.department,
          "Year": s.year, "GPA": s.gpa, "Attendance %": s.attendance,
          "Email": s.email, "Phone": s.phone, "Join Year": s.joinYear,
        })), "students.csv")
        toast("Downloaded students.csv", "success")
      },
    },
    {
      label: "Generate GPA Distribution Chart",
      icon: BarChart3,
      onClick: () => setChartOpen(true),
    },
  ]

  const columns = [
    { key: "id" as const, label: "Student ID", sortable: true },
    { key: "name" as const, label: "Name", sortable: true },
    { key: "department" as const, label: "Department", sortable: true },
    { key: "year" as const, label: "Year", sortable: true },
    {
      key: "gpa" as const,
      label: "GPA",
      sortable: true,
      render: (value: unknown) => (
        <span className={cn("font-medium", Number(value) >= 8 ? "text-green-500" : Number(value) >= 7 ? "text-yellow-500" : "text-red-400")}>
          {String(value)}
        </span>
      ),
    },
    {
      key: "attendance" as const,
      label: "Attendance %",
      sortable: true,
      render: (value: unknown) => (
        <div className="flex items-center gap-2">
          <div className="h-2 w-16 rounded-full bg-secondary overflow-hidden">
            <div className={cn("h-full rounded-full", Number(value) >= 75 ? "bg-green-500" : "bg-red-400")} style={{ width: `${value}%` }} />
          </div>
          <span className={cn("text-sm", Number(value) < 75 && "text-red-400")}>{String(value)}%</span>
        </div>
      ),
    },
  ]

  const handleChat = async (query: string) => {
    
    const result = await routeQuery(query, { students, faculty: [], courses: [], attendance: [] })

    
    if (result.mutation) {
      const { type, payload } = result.mutation
      if (type === "enroll_student") {
        const newStudent = addStudent(payload as Omit<Student, "id">)
        addAuditLog({
          action: "AI Enrolled Student",
          description: `AI automatically enrolled ${newStudent.name} in ${newStudent.department}`,
          agent: "Student Agent",
          user: "Admin",
          type: "create",
          iconName: "UserPlus",
        })
        toast(`✅ AI enrolled "${newStudent.name}" in ${newStudent.department}!`, "success")
      } else if (type === "delete_student") {
        const { id, name } = payload as { id: string; name: string }
        deleteStudent(id)
        addAuditLog({
          action: "AI Deleted Student",
          description: `AI removed ${name} from records`,
          agent: "Student Agent",
          user: "Admin",
          type: "delete",
          iconName: "Trash2",
        })
        toast(`AI deleted "${name}" from records.`, "info")
      } else if (type === "update_student") {
        const { id, name, field, value } = payload as { id: string; name: string; field: string; value: string | number }
        updateStudent(id, { [field]: value })
        addAuditLog({
          action: "AI Updated Student Record",
          description: `AI updated ${field} to "${value}" for ${name}`,
          agent: "Student Agent",
          user: "Admin",
          type: "update",
          iconName: "Edit",
        })
        toast(`✅ Updated ${field} for ${name} to "${value}"`, "success")
      }
    }

    return result
  }

  return (
    <>
      <AgentWorkspace
        title="Student Management Agent"
        description="Manage student records, enrollment, updates and reporting."
        icon={Users}
        actions={actions}
        suggestedQueries={suggestedQueries}
        variant="blue"
        onQuery={handleChat}
      >
        <div ref={tableRef}>
          <DataTable
            title="Student Records"
            data={displayData}
            columns={columns}
            searchPlaceholder="Search students..."
            onExport={() => {
              exportToCSV(displayData.map(s => ({
                "Student ID": s.id, "Name": s.name, "Department": s.department,
                "Year": s.year, "GPA": s.gpa, "Attendance %": s.attendance,
              })), "students.csv")
              toast("Downloaded students.csv", "success")
            }}
            onChart={() => setChartOpen(true)}
          />
        </div>
      </AgentWorkspace>

      {}
      <Modal open={activeModal === "enroll"} onClose={() => setActiveModal(null)} title="Enroll New Student">
        <EnrollModal
          onClose={() => setActiveModal(null)}
          onSubmit={(data) => {
            const s = addStudent(data)
            addAuditLog({
              action: "Student Enrolled",
              description: `Enrolled new student ${s.name} in ${s.department}`,
              agent: "Student Agent",
              user: "Admin",
              type: "create",
              iconName: "UserPlus"
            })
            toast(`Student "${s.name}" enrolled successfully!`, "success")
          }}
        />
      </Modal>

      <Modal open={activeModal === "update"} onClose={() => setActiveModal(null)} title="Update Student Record">
        <UpdateModal
          students={students}
          onClose={() => setActiveModal(null)}
          onSubmit={(id, updates) => {
            updateStudent(id, updates)
            const s = students.find(st => st.id === id)
            addAuditLog({
              action: "Student Record Updated",
              description: `Updated record for student ${s?.name} (${id})`,
              agent: "Student Agent",
              user: "Admin",
              type: "update",
              iconName: "Edit"
            })
            toast("Student record updated successfully!", "success")
          }}
        />
      </Modal>

      <Modal open={activeModal === "delete"} onClose={() => setActiveModal(null)} title="Delete Student" size="sm">
        <DeleteModal
          students={students}
          onClose={() => setActiveModal(null)}
          onSubmit={(id) => {
            const s = students.find(s => s.id === id)
            deleteStudent(id)
            addAuditLog({
              action: "Student Record Deleted",
              description: `Deleted record for student ${s?.name} (${id})`,
              agent: "Student Agent",
              user: "Admin",
              type: "delete",
              iconName: "Trash2"
            })
            toast(`Student "${s?.name}" deleted.`, "info")
          }}
        />
      </Modal>

      <ChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        title="GPA Distribution Chart"
        chartType="bar"
        data={gpaChartData}
        xKey="label"
        yKey="Students"
      />
    </>
  )
}
