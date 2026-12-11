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
import { GraduationCap, UserPlus, Edit, BookOpen, Eye, FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Faculty } from "@/lib/data/faculty"

const departments = ["Computer Science","Electronics","Mechanical","Civil","Mathematics","Physics","Chemistry","Biotechnology","Information Technology","Electrical"]
const designations = ["Assistant Professor","Associate Professor","Professor","Senior Professor","Head of Department"]
const qualifications = ["M.Tech, PhD","M.E., PhD","MSc, PhD","MBA, PhD","B.Tech, M.Tech, PhD"]

const suggestedQueries = [
  "Assign Data Structures to Prof Kumar",
  "Show faculty teaching more than 3 subjects",
  "Generate faculty workload report",
  "List all professors in Computer Science",
]

function AddFacultyModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (f: Omit<Faculty, "id">) => void }) {
  const [form, setForm] = useState({ name: "", department: "Computer Science", designation: "Assistant Professor", subjects: [] as string[], experience: 5, rating: 4.0, email: "", phone: "", qualification: "M.Tech, PhD" })
  const [subjectInput, setSubjectInput] = useState("")
  const set = (k: string, v: unknown) => setForm(prev => ({ ...prev, [k]: v }))
  const addSubject = () => { if (subjectInput.trim() && !form.subjects.includes(subjectInput.trim())) { set("subjects", [...form.subjects, subjectInput.trim()]); setSubjectInput("") } }
  const removeSubject = (s: string) => set("subjects", form.subjects.filter((x: string) => x !== s))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Full Name *</label>
          <input value={form.name} onChange={e => set("name", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-accent/50" placeholder="e.g. Dr. Anil Sharma" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Department *</label>
          <select value={form.department} onChange={e => set("department", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Designation</label>
          <select value={form.designation} onChange={e => set("designation", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            {designations.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Experience (years)</label>
          <input type="number" min="0" max="50" value={form.experience} onChange={e => set("experience", parseInt(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Rating (1–5)</label>
          <input type="number" step="0.1" min="1" max="5" value={form.rating} onChange={e => set("rating", parseFloat(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Qualification</label>
          <select value={form.qualification} onChange={e => set("qualification", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            {qualifications.map(q => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Email</label>
          <input value={form.email} onChange={e => set("email", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none" placeholder="faculty@campus.edu" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Phone</label>
          <input value={form.phone} onChange={e => set("phone", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none" placeholder="9700000000" />
        </div>
      </div>
      <div>
        <label className="block text-xs text-muted-foreground mb-1">Subjects Assigned</label>
        <div className="flex gap-2 mb-2">
          <input value={subjectInput} onChange={e => setSubjectInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addSubject()} className="flex-1 rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none" placeholder="Type subject and press Enter" />
          <button onClick={addSubject} className="rounded-lg bg-accent/20 border border-accent/30 px-3 py-2 text-xs text-accent hover:bg-accent/30 transition-colors">Add</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.subjects.map((s: string) => (
            <span key={s} className="flex items-center gap-1 rounded-full bg-accent/20 px-3 py-1 text-xs text-accent">
              {s}
              <button onClick={() => removeSubject(s)} className="ml-1 text-accent/60 hover:text-accent">×</button>
            </span>
          ))}
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
        <button onClick={() => { if (form.name.trim()) { onSubmit(form); onClose() } }} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 transition-colors">Add Faculty</button>
      </div>
    </div>
  )
}

function AssignSubjectModal({ faculty, onClose, onSubmit }: { faculty: Faculty[]; onClose: () => void; onSubmit: (id: string, subject: string) => void }) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Faculty | null>(null)
  const [subject, setSubject] = useState("")
  const filtered = faculty.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).slice(0, 8)

  if (selected) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-accent/30 bg-accent/5 p-3">
          <p className="text-sm font-medium text-foreground">{selected.name}</p>
          <p className="text-xs text-muted-foreground">{selected.department} — {selected.subjects.length} subjects currently</p>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">New Subject to Assign *</label>
          <input value={subject} onChange={e => setSubject(e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-accent/50" placeholder="e.g. Advanced Algorithms" autoFocus />
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setSelected(null)} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Back</button>
          <button onClick={() => { if (subject.trim()) { onSubmit(selected.id, subject.trim()); onClose() } }} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 transition-colors">Assign Subject</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search faculty member..." className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-accent/50" autoFocus />
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {filtered.map(f => (
          <button key={f.id} onClick={() => setSelected(f)} className="w-full rounded-lg border border-border/50 bg-secondary/20 px-4 py-3 text-left hover:border-accent/40 transition-all">
            <p className="text-sm font-medium text-foreground">{f.name}</p>
            <p className="text-xs text-muted-foreground">{f.department} — {f.subjects.length} subjects: {f.subjects.slice(0, 2).join(", ")}{f.subjects.length > 2 ? "..." : ""}</p>
          </button>
        ))}
      </div>
      <div className="flex justify-end"><button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground transition-colors">Cancel</button></div>
    </div>
  )
}

export default function FacultyAgentPage() {
  const { faculty, courses, students, attendance, addFaculty, updateFaculty } = useStore()
  const { toast } = useToast()
  const [modalType, setModalType] = useState<"add" | "assign" | "workload" | null>(null)
  const [sortOverload, setSortOverload] = useState(false)
  const [chartOpen, setChartOpen] = useState(false)

  const displayData = useMemo(() => {
    let data = faculty
    if (sortOverload) data = [...data].sort((a, b) => b.subjects.length - a.subjects.length)
    return data
  }, [faculty, sortOverload])

  const workloadChartData = useMemo(() =>
    [...faculty].sort((a, b) => b.subjects.length - a.subjects.length).slice(0, 10).map(f => ({
      label: f.name.split(" ").slice(-1)[0],
      value: f.subjects.length,
      Subjects: f.subjects.length,
    })), [faculty])

  const actions = [
    { label: "Add Faculty", icon: UserPlus, onClick: () => setModalType("add") },
    { label: "Update Faculty Profile", icon: Edit, onClick: () => setModalType("assign") },
    { label: "Assign Subject", icon: BookOpen, onClick: () => setModalType("assign") },
    {
      label: "View Faculty Workload",
      icon: Eye,
      onClick: () => {
        setSortOverload(v => !v)
        toast(sortOverload ? "Showing all faculty" : "Sorted by workload (highest first)", "info")
      }
    },
    {
      label: "Generate Workload Report",
      icon: FileText,
      onClick: () => setChartOpen(true)
    },
  ]

  const columns = [
    { key: "id" as const, label: "Faculty ID", sortable: true },
    { key: "name" as const, label: "Name", sortable: true },
    { key: "department" as const, label: "Department", sortable: true },
    { key: "designation" as const, label: "Designation", sortable: true },
    {
      key: "subjects" as const,
      label: "Subjects",
      sortable: true,
      render: (value: unknown) => {
        const arr = value as string[]
        return (
          <div>
            <span className={cn("font-medium", arr.length > 3 ? "text-accent" : "text-foreground")}>{arr.length}</span>
            <span className="text-xs text-muted-foreground ml-2">{arr.slice(0, 2).join(", ")}{arr.length > 2 ? "..." : ""}</span>
          </div>
        )
      }
    },
    { key: "experience" as const, label: "Experience (yrs)", sortable: true },
    {
      key: "rating" as const,
      label: "Rating",
      sortable: true,
      render: (value: unknown) => (
        <div className="flex items-center gap-1">
          <span className="text-yellow-400">★</span>
          <span className="text-sm">{String(value)}</span>
        </div>
      ),
    },
  ]

  const handleChat = (query: string) => routeQuery(query, { students, faculty, courses, attendance })

  return (
    <>
      <AgentWorkspace
        title="Faculty Management Agent"
        description="Handle faculty profiles, workload distribution, subject assignments, and performance tracking."
        icon={GraduationCap}
        actions={actions}
        suggestedQueries={suggestedQueries}
        variant="red"
        onQuery={handleChat}
      >
        <DataTable
          title="Faculty Records"
          data={displayData}
          columns={columns}
          searchPlaceholder="Search faculty..."
          onExport={() => {
            exportToCSV(faculty.map(f => ({ "Faculty ID": f.id, "Name": f.name, "Department": f.department, "Designation": f.designation, "Subjects": f.subjects.join("; "), "Experience": f.experience, "Rating": f.rating, "Qualification": f.qualification })), "faculty.csv")
            toast("Downloaded faculty.csv", "success")
          }}
          onChart={() => setChartOpen(true)}
        />
      </AgentWorkspace>

      <Modal open={modalType === "add"} onClose={() => setModalType(null)} title="Add New Faculty Member" size="lg">
        <AddFacultyModal
          onClose={() => setModalType(null)}
          onSubmit={(data) => { addFaculty(data); toast(`Faculty "${data.name}" added successfully!`, "success") }}
        />
      </Modal>

      <Modal open={modalType === "assign"} onClose={() => setModalType(null)} title="Assign Subject to Faculty">
        <AssignSubjectModal
          faculty={faculty}
          onClose={() => setModalType(null)}
          onSubmit={(id, subject) => {
            const f = faculty.find(f => f.id === id)!
            if (!f.subjects.includes(subject)) {
              updateFaculty(id, { subjects: [...f.subjects, subject] })
              toast(`Subject "${subject}" assigned to ${f.name}`, "success")
            } else {
              toast("Subject already assigned to this faculty", "warning")
            }
          }}
        />
      </Modal>

      <ChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        title="Faculty Workload Report (Top 10)"
        chartType="bar"
        data={workloadChartData}
        xKey="label"
        yKey="Subjects"
      />
    </>
  )
}
