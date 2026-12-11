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
import { BookOpen, Plus, Award, UserPlus, Eye, Edit } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Course } from "@/lib/data/courses"

const departments = ["Computer Science","Electronics","Mechanical","Civil","Mathematics","Physics","Chemistry","Biotechnology","Information Technology","Electrical"]
const semesters = [1, 2, 3, 4, 5, 6, 7, 8]

const suggestedQueries = [
  "Create new elective for semester 5",
  "List courses offered in semester 3",
  "Assign database systems to Prof Kumar",
  "Show all courses with more than 4 credits",
]

function CreateCourseModal({ faculty, onClose, onSubmit }: {
  faculty: { id: string; name: string; department: string }[]
  onClose: () => void
  onSubmit: (c: Omit<Course, "code">) => void
}) {
  const [form, setForm] = useState({
    name: "", department: "Computer Science", credits: 3, semester: 5,
    faculty: "", enrolled: 0, maxCapacity: 60, description: ""
  })
  const set = (k: string, v: unknown) => setForm(prev => ({ ...prev, [k]: v }))
  const deptFaculty = faculty.filter(f => f.department === form.department)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">Course Name *</label>
          <input value={form.name} onChange={e => set("name", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-neon-cyan/50" placeholder="e.g. Advanced Algorithms" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Department *</label>
          <select value={form.department} onChange={e => set("department", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Credits</label>
          <select value={form.credits} onChange={e => set("credits", Number(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            {[1,2,3,4,5].map(c => <option key={c} value={c}>{c} credits</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Semester</label>
          <select value={form.semester} onChange={e => set("semester", Number(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            {semesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Max Capacity</label>
          <input type="number" value={form.maxCapacity} onChange={e => set("maxCapacity", parseInt(e.target.value))} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">Assign Faculty</label>
          <select value={form.faculty} onChange={e => set("faculty", e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none">
            <option value="">Unassigned</option>
            {deptFaculty.map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">Description</label>
          <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none resize-none focus:border-neon-cyan/50" placeholder="Brief course description..." />
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
        <button onClick={() => { if (form.name.trim()) { onSubmit(form); onClose() } }} className="rounded-lg bg-neon-cyan px-4 py-2 text-sm font-medium text-black hover:bg-neon-cyan/90 transition-colors">Create Course</button>
      </div>
    </div>
  )
}

function AssignFacultyModal({ courses, faculty, onClose, onSubmit }: {
  courses: Course[]
  faculty: { id: string; name: string; department: string }[]
  onClose: () => void
  onSubmit: (code: string, facultyName: string) => void
}) {
  const [courseCode, setCourseCode] = useState(courses[0]?.code || "")
  const [facultyId, setFacultyId] = useState("")
  const selectedCourse = courses.find(c => c.code === courseCode)
  const deptFaculty = faculty.filter(f => selectedCourse && f.department === selectedCourse.department)

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-muted-foreground mb-1">Select Course *</label>
        <select value={courseCode} onChange={e => setCourseCode(e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-neon-cyan/50">
          {courses.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
        </select>
      </div>
      {selectedCourse && (
        <div className="rounded-lg border border-neon-cyan/20 bg-neon-cyan/5 p-3 text-xs text-muted-foreground">
          Current faculty: <span className="text-foreground">{selectedCourse.faculty || "Unassigned"}</span>
        </div>
      )}
      <div>
        <label className="block text-xs text-muted-foreground mb-1">Assign Faculty *</label>
        <select value={facultyId} onChange={e => setFacultyId(e.target.value)} className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-neon-cyan/50">
          <option value="">Select faculty...</option>
          {(deptFaculty.length > 0 ? deptFaculty : faculty.slice(0, 20)).map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
        </select>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={onClose} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
        <button onClick={() => { if (facultyId) { onSubmit(courseCode, facultyId); onClose() } }} className="rounded-lg bg-neon-cyan px-4 py-2 text-sm font-medium text-black hover:bg-neon-cyan/90 transition-colors">Assign Faculty</button>
      </div>
    </div>
  )
}

export default function CoursesAgentPage() {
  const { courses, faculty, students, attendance, addCourse, updateCourse } = useStore()
  const { toast } = useToast()
  const [modalType, setModalType] = useState<"create" | "assign" | "credits" | null>(null)
  const [chartOpen, setChartOpen] = useState(false)

  const displayData = useMemo(() => {
    return courses
  }, [courses])

  const enrollmentChartData = useMemo(() =>
    [...courses].sort((a, b) => b.enrolled - a.enrolled).slice(0, 10).map(c => ({
      label: c.code,
      value: c.enrolled,
      Enrolled: c.enrolled,
    })), [courses])



  const actions = [
    { label: "Create Course", icon: Plus, onClick: () => setModalType("create") },
    { label: "Assign Credits", icon: Award, onClick: () => { toast("Select a course in the table and use the edit to modify credits", "info") } },
    { label: "Assign Faculty", icon: UserPlus, onClick: () => setModalType("assign") },
    {
      label: "Modify Curriculum",
      icon: Edit,
      onClick: () => toast("Click on any course row to modify its curriculum details", "info"),
    },
  ]

  const columns = [
    { key: "code" as const, label: "Course Code", sortable: true },
    { key: "name" as const, label: "Course Name", sortable: true },
    { key: "department" as const, label: "Department", sortable: true },
    {
      key: "credits" as const,
      label: "Credits",
      sortable: true,
      render: (value: unknown) => (
        <div className="flex items-center gap-1">
          {Array.from({ length: Number(value) }).map((_, i) => (
            <div key={i} className="h-2 w-2 rounded-full bg-neon-cyan" />
          ))}
          <span className="ml-2 text-sm text-muted-foreground">{String(value)}</span>
        </div>
      ),
    },
    {
      key: "semester" as const,
      label: "Semester",
      sortable: true,
      render: (value: unknown) => (
        <span className="rounded-full bg-secondary/50 px-2 py-1 text-xs">Sem {String(value)}</span>
      ),
    },
    { key: "faculty" as const, label: "Faculty", sortable: true },
    {
      key: "enrolled" as const,
      label: "Enrolled",
      sortable: true,
      render: (value: unknown, row: unknown) => {
        const course = row as Course
        const pct = Math.round((course.enrolled / course.maxCapacity) * 100)
        return (
          <div className="flex items-center gap-2">
            <span className={cn("font-medium", pct >= 90 ? "text-red-400" : pct >= 70 ? "text-yellow-400" : "text-green-400")}>{String(value)}</span>
            <span className="text-xs text-muted-foreground">/ {course.maxCapacity}</span>
          </div>
        )
      },
    },
  ]

  const handleChat = (query: string) => routeQuery(query, { students, faculty, courses, attendance })

  return (
    <>
      <AgentWorkspace
        title="Courses & Curriculum Agent"
        description="Manage course creation, credit assignments, curriculum updates, and semester planning."
        icon={BookOpen}
        actions={actions}
        suggestedQueries={suggestedQueries}
        variant="cyan"
        onQuery={handleChat}
      >
        <div>
          <DataTable
            title="Course Catalog"
            data={displayData}
            columns={columns}
            searchPlaceholder="Search courses..."
            onExport={() => {
              exportToCSV(displayData.map(c => ({
                "Code": c.code, "Name": c.name, "Department": c.department,
                "Credits": c.credits, "Semester": c.semester, "Faculty": c.faculty,
                "Enrolled": c.enrolled, "Max Capacity": c.maxCapacity,
              })), "courses.csv")
              toast("Downloaded courses.csv", "success")
            }}
            onChart={() => setChartOpen(true)}
          />
        </div>
      </AgentWorkspace>

      <Modal open={modalType === "create"} onClose={() => setModalType(null)} title="Create New Course" size="lg">
        <CreateCourseModal
          faculty={faculty}
          onClose={() => setModalType(null)}
          onSubmit={(data) => { addCourse(data); toast(`Course "${data.name}" created successfully!`, "success") }}
        />
      </Modal>

      <Modal open={modalType === "assign"} onClose={() => setModalType(null)} title="Assign Faculty to Course" size="md">
        <AssignFacultyModal
          courses={courses}
          faculty={faculty}
          onClose={() => setModalType(null)}
          onSubmit={(code, facultyName) => {
            updateCourse(code, { faculty: facultyName })
            toast(`Faculty assigned to ${code} successfully!`, "success")
          }}
        />
      </Modal>



      <ChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        title="Course Enrollment Chart (Top 10)"
        chartType="bar"
        data={enrollmentChartData}
        xKey="label"
        yKey="Enrolled"
      />
    </>
  )
}
