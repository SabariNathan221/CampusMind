



import { Student } from "@/lib/data/students"
import { Faculty } from "@/lib/data/faculty"
import { Course } from "@/lib/data/courses"
import { AttendanceRecord } from "@/lib/data/store"

interface StoreData {
  students: Student[]
  faculty: Faculty[]
  courses: Course[]
  attendance: AttendanceRecord[]
  customRecords?: any[]
}

export interface ChartData {
  type: string
  title: string
  data: Record<string, unknown>[]
  xKey?: string
  yKeys?: string[]
}

export interface MutationAction {
  type: "enroll_student" | "delete_student" | "update_student"
  payload: Record<string, unknown>
}

export interface RouteResult {
  agent: string
  response: string
  chartData?: ChartData
  mutation?: MutationAction
  data?: unknown[]
  action?: "filter_students" | "filter_faculty" | "filter_attendance" | "filter_courses" | "show_chart" | "export_csv" | null
}

function detectAgent(query: string): string {
  const q = query.toLowerCase()
  if (q.includes("attendance") || q.includes("absent") || q.includes("below 75")) return "Attendance Agent"
  if (q.includes("faculty") || q.includes("professor") || q.includes("prof") || q.includes("teacher")) return "Faculty Agent"
  if (q.includes("course") || q.includes("subject") || q.includes("curriculum") || q.includes("semester")) return "Courses Agent"
  if (q.includes("analytics") || q.includes("compare") || q.includes("trend") || q.includes("pass rate") || q.includes("insight")) return "Analytics Agent"
  if (q.includes("student") || q.includes("gpa") || q.includes("enroll") || q.includes("grade") || q.includes("department")) return "Student Agent"
  return "Analytics Agent"
}

function buildChartFromQuery(query: string, store: StoreData): ChartData | null {
  const q = query.toLowerCase()
  const { students, faculty } = store

  const chartKeywords = ["chart", "graph", "plot", "visual", "heatmap", "radar", "scatter", "map", "trend", "distribution"]
  const isChartRequest = chartKeywords.some(kw => q.includes(kw))
  if (!isChartRequest) return null

  
  if (q.includes("heatmap") || (q.includes("attendance") && q.includes("week"))) {
    const depts = [...new Set(students.map(s => s.department))]
    const data = depts.map(d => {
       const ds = students.filter(s => s.department === d)
       const baseAtt = ds.length > 0 ? ds.reduce((acc, s) => acc + s.attendance, 0) / ds.length : 85;
       return {
         name: d.split(" ")[0],
         W1: Math.min(100, Math.round(baseAtt + (Math.random() * 8 - 4))),
         W2: Math.min(100, Math.round(baseAtt + (Math.random() * 8 - 4))),
         W3: Math.min(100, Math.round(baseAtt + (Math.random() * 8 - 4))),
         W4: Math.min(100, Math.round(baseAtt + (Math.random() * 8 - 4))),
       }
    })
    return { type: "heatmap", title: "Attendance Heatmap by Department", data, xKey: "name", yKeys: ["W1", "W2", "W3", "W4"] }
  }

  
  if (q.includes("radar") || q.includes("spider")) {
    const data = [
      { subject: "Teaching", A: 85, B: 90 },
      { subject: "Research", A: 70, B: 65 },
      { subject: "Admin", A: 60, B: 75 },
      { subject: "Mentoring", A: 80, B: 70 },
      { subject: "Publications", A: 55, B: 80 },
    ]
    return { type: "radar", title: "Faculty Workload Analysis", data, xKey: "subject", yKeys: ["A", "B"] }
  }

  
  if ((q.includes("gpa") && q.includes("attendance")) || (q.includes("attendance") && q.includes("gpa"))) {
    const data = students.slice(0, 30).map(s => ({
      name: s.name.split(" ")[0], 
      GPA: s.gpa,
      Attendance: s.attendance,
    }))
    return { type: q.includes("scatter") ? "scatter" : "bar", title: "GPA vs Attendance per Student", data, xKey: "name", yKeys: ["GPA", "Attendance"] }
  }

  
  if (q.includes("gpa") && (q.includes("distribut") || q.includes("range") || q.includes("histogram"))) {
    const ranges = [
      { label: "<5", min: 0, max: 4.99 },
      { label: "5–6", min: 5, max: 5.99 },
      { label: "6–7", min: 6, max: 6.99 },
      { label: "7–8", min: 7, max: 7.99 },
      { label: "8–9", min: 8, max: 8.99 },
      { label: ">9", min: 9, max: 10 },
    ]
    const data = ranges.map(r => ({ name: r.label, Students: students.filter(s => s.gpa >= r.min && s.gpa <= r.max).length }))
    return { type: "bar", title: "GPA Distribution", data, xKey: "name", yKeys: ["Students"] }
  }

  
  if (q.includes("gpa") && (q.includes("chart") || q.includes("graph") || q.includes("bar"))) {
    const data = students.slice(0, 20).map(s => ({ name: s.name.split(" ")[0], GPA: s.gpa }))
    return { type: "bar", title: "Student GPA Chart", data, xKey: "name", yKeys: ["GPA"] }
  }

  
  if (q.includes("attendance") && (q.includes("chart") || q.includes("graph") || q.includes("bar"))) {
    const data = students.slice(0, 20).map(s => ({ name: s.name.split(" ")[0], Attendance: s.attendance }))
    return { type: "bar", title: "Student Attendance Chart", data, xKey: "name", yKeys: ["Attendance"] }
  }

  
  if (q.includes("pass rate") || (q.includes("department") && (q.includes("chart") || q.includes("compare")))) {
    const depts = [...new Set(students.map(s => s.department))]
    const data = depts.map(d => {
      const ds = students.filter(s => s.department === d)
      return { name: d.split(" ")[0], "Pass Rate": Math.round(ds.filter(s => s.gpa >= 5).length / Math.max(ds.length, 1) * 100) }
    })
    return { type: "bar", title: "Department Pass Rates (%)", data, xKey: "name", yKeys: ["Pass Rate"] }
  }

  
  if (q.includes("faculty") && (q.includes("chart") || q.includes("department"))) {
    const depts = [...new Set(faculty.map(f => f.department))]
    const data = depts.map(d => ({ name: d.split(" ")[0], Faculty: faculty.filter(f => f.department === d).length }))
    return { type: "pie", title: "Faculty by Department", data, xKey: "name", yKeys: ["Faculty"] }
  }

  
  if (q.includes("enroll") && (q.includes("chart") || q.includes("department"))) {
    const depts = [...new Set(students.map(s => s.department))]
    const data = depts.map(d => ({ name: d.split(" ")[0], Students: students.filter(s => s.department === d).length }))
    return { type: "bar", title: "Students per Department", data, xKey: "name", yKeys: ["Students"] }
  }

  
  return {
    type: "bar",
    title: "Student GPA Overview",
    data: students.slice(0, 20).map(s => ({ name: s.name.split(" ")[0], GPA: s.gpa })),
    xKey: "name",
    yKeys: ["GPA"],
  }
}

function detectMutation(query: string, store: StoreData): MutationAction | null {
  const q = query.toLowerCase()
  const { students } = store

  
  if (q.includes("enroll") || (q.includes("add") && q.includes("student"))) {
    const nameMatch = query.match(/(?:enroll|add\s+student)\s+([A-Za-z\s]+?)(?:\s+(?:in|at|with|gpa|attendance)\b|$)/i)
    
    
    const depts = ["computer science", "electronics", "mechanical", "civil", "mathematics", "physics", "chemistry", "biotechnology", "information technology", "electrical"]
    const dept = depts.find(d => q.includes(d)) || "Computer Science"

    
    const gpaMatch = query.match(/(?:with\s+)?(\d+(?:\.\d+)?)\s*gpa/i) || query.match(/gpa\s+(?:of\s+)?(\d+(?:\.\d+)?)/i)
    const attMatch = query.match(/(\d+)\s*%?\s*attendance/i) || query.match(/attendance\s+(?:of\s+)?(\d+)\s*%?/i)
    const yearMatch = query.match(/(1st|2nd|3rd|4th|1|2|3|4)(?:\s*year|\s*yr)/i)

    if (nameMatch) {
      let name = nameMatch[1].trim()
      
      name = name.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ")

      let gpa = 7.0
      if (gpaMatch) gpa = parseFloat(gpaMatch[1])
      
      let attendance = 85
      if (attMatch) attendance = parseInt(attMatch[1], 10)
      
      let year = 1
      if (yearMatch) {
        const yStr = yearMatch[1].toLowerCase()
        if (yStr.includes("1")) year = 1
        else if (yStr.includes("2")) year = 2
        else if (yStr.includes("3")) year = 3
        else if (yStr.includes("4")) year = 4
      }

      
      const formattedDept = dept.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")

      return {
        type: "enroll_student",
        payload: { name, department: formattedDept, year, gpa, attendance, email: `${name.toLowerCase().replace(/\s/g, ".")}@campus.edu`, phone: "", joinYear: new Date().getFullYear(), status: "Active" }
      }
    }
  }

  
  if (q.includes("delete") || q.includes("remove")) {
    const nameMatch = query.match(/(?:delete|remove)\s+(?:student\s+)?([A-Z][a-zA-Z\s]+?)(?:\s+from|$|\.|,)/i)
    if (nameMatch) {
      const name = nameMatch[1].trim()
      const found = students.find(s => s.name.toLowerCase().includes(name.toLowerCase()))
      if (found) return { type: "delete_student", payload: { id: found.id, name: found.name } }
    }
  }

  
  const updateKeywords = ["update", "change", "set", "modify"]
  const isUpdate = updateKeywords.some(kw => q.includes(kw))
  if (isUpdate) {
    const fieldMap: Record<string, string> = {
      phone: "phone", "phone number": "phone", mobile: "phone",
      gpa: "gpa", grade: "gpa",
      attendance: "attendance",
      email: "email",
      year: "year",
      department: "department", dept: "department",
      name: "name",
    }

    
    const pattern1 = query.match(/(?:update|change|set|modify)\s+(?:the\s+)?(\w[\w\s]*?)\s+(?:to|=)\s+([\w@.\s-]+?)\s+(?:for|of)\s+([A-Za-z\s]+?)(?:\s*$|[.,!?])/i)
    
    const pattern2 = query.match(/(?:update|change|set|modify)\s+(?:the\s+)?(\w[\w\s]*?)\s+(?:of|for)\s+([A-Za-z\s]+?)\s+(?:to|=)\s+([\w@.\s-]+?)(?:\s*$|[.,!?])/i)
    
    const pattern3 = query.match(/(?:update|change|set|modify)\s+([A-Za-z\s]+?)\s+(phone|phone\snumber|mobile|gpa|grade|attendance|email|year|department|dept|name)\s+(?:to|=)\s+([\w@.\s-]+?)(?:\s*$|[.,!?])/i)

    let fieldRaw: string | undefined, valueRaw: string | undefined, nameRaw: string | undefined

    if (pattern1) {
      fieldRaw = pattern1[1].trim()
      valueRaw = pattern1[2].trim()
      nameRaw = pattern1[3].trim()
    } else if (pattern2) {
      fieldRaw = pattern2[1].trim()
      nameRaw = pattern2[2].trim()
      valueRaw = pattern2[3].trim()
    } else if (pattern3) {
      nameRaw = pattern3[1].trim()
      fieldRaw = pattern3[2].trim()
      valueRaw = pattern3[3].trim()
    }

    if (fieldRaw && valueRaw && nameRaw) {
      const field = Object.entries(fieldMap).find(([k]) => fieldRaw!.toLowerCase().includes(k))?.[1]
      const found = students.find(s => s.name.toLowerCase().includes(nameRaw!.toLowerCase()))
      if (field && found) {
        let parsedValue: string | number = valueRaw
        if (field === "gpa") parsedValue = parseFloat(valueRaw) || 0
        if (field === "attendance" || field === "year") parsedValue = parseInt(valueRaw, 10) || 0
        return {
          type: "update_student",
          payload: { id: found.id, name: found.name, field, value: parsedValue }
        }
      }
    }
  }

  return null
}

function buildDataContext(query: string, store: StoreData): string {
  const q = query.toLowerCase()
  const { students, faculty, courses, attendance } = store
  const lines: string[] = []

  lines.push(`=== University Summary ===`)
  lines.push(`Total Students: ${students.length}, Faculty: ${faculty.length}, Courses: ${courses.length}`)
  lines.push(`Avg GPA: ${(students.reduce((s, x) => s + x.gpa, 0) / Math.max(students.length, 1)).toFixed(2)}, Avg Attendance: ${(students.reduce((s, x) => s + x.attendance, 0) / Math.max(students.length, 1)).toFixed(1)}%`)

  
  const mentionedStudents = students.filter(s => {
    const nameParts = s.name.toLowerCase().split(' ')
    return q.includes(s.name.toLowerCase()) || 
           (nameParts.length > 0 && nameParts[0].length > 2 && q.includes(nameParts[0]))
  })
  if (mentionedStudents.length > 0) {
    lines.push(`\n=== Mentioned Students ===`)
    mentionedStudents.slice(0, 5).forEach(s => {
      lines.push(`- ${s.name} (ID: ${s.id}) | Dept: ${s.department} | Year: ${s.year} | GPA: ${s.gpa} | Att: ${s.attendance}% | Email: ${s.email} | Phone: ${s.phone || 'N/A'}`)
    })
  }

  
  if (q.includes("gpa")) {
    const numMatch = q.match(/(\d+\.?\d*)/)
    if (numMatch) {
      const threshold = parseFloat(numMatch[1])
      
      const exact = students.filter(s => Math.round(s.gpa * 10) === Math.round(threshold * 10))
      const above = students.filter(s => s.gpa >= threshold)
      lines.push(`\n=== Students with GPA = ${threshold} (exact) : ${exact.length} found ===`)
      exact.forEach(s => lines.push(`- ${s.name} | ${s.department} | Year ${s.year} | GPA: ${s.gpa} | Att: ${s.attendance}%`))
      lines.push(`\n=== Students with GPA >= ${threshold} : ${above.length} total ===`)
      above.slice(0, 20).forEach(s => lines.push(`- ${s.name} | ${s.department} | GPA: ${s.gpa}`))
    } else {
      
      const top = [...students].sort((a, b) => b.gpa - a.gpa).slice(0, 15)
      lines.push(`\n=== Top Students by GPA ===`)
      top.forEach(s => lines.push(`- ${s.name} | ${s.department} | GPA: ${s.gpa}`))
    }
  }

  if (q.includes("attendance") && !q.includes("chart")) {
    const atRisk = students.filter(s => s.attendance < 75)
    lines.push(`\n=== Students Below 75% Attendance: ${atRisk.length} ===`)
    atRisk.slice(0, 15).forEach(s => lines.push(`- ${s.name} | ${s.department} | Att: ${s.attendance}%`))
  }

  if (q.includes("faculty")) {
    lines.push(`\n=== Faculty (sample 20) ===`)
    faculty.slice(0, 20).forEach(f => lines.push(`- ${f.name} | ${f.department} | ${f.designation} | ${f.experience}yrs`))
  }

  if (q.includes("course") || q.includes("semester")) {
    lines.push(`\n=== Courses ===`)
    courses.slice(0, 20).forEach(c => lines.push(`- ${c.code}: ${c.name} | ${c.department} | Sem ${c.semester} | ${c.credits}cr`))
  }

  if (q.includes("compare") || q.includes("pass rate") || q.includes("department")) {
    const depts = [...new Set(students.map(s => s.department))]
    lines.push(`\n=== Department Stats ===`)
    depts.forEach(dept => {
      const ds = students.filter(s => s.department === dept)
      const pass = Math.round(ds.filter(s => s.gpa >= 5).length / Math.max(ds.length, 1) * 100)
      lines.push(`- ${dept}: ${ds.length} students, Pass: ${pass}%, Avg GPA: ${(ds.reduce((s, x) => s + x.gpa, 0) / Math.max(ds.length, 1)).toFixed(2)}`)
    })
  }

  
  if (store.customRecords && store.customRecords.length > 0) {
    lines.push(`\n=== Custom Operation Records ===`)
    store.customRecords.slice(0, 50).forEach(r => {
      const fields = Object.entries(r).filter(([k]) => k !== "id" && k !== "operationId").map(([k, v]) => `${k}: ${v}`).join(", ")
      lines.push(`- [${r.operationId}] ${fields}`)
    })
  }

  return lines.join("\n")
}

function getFilteredData(query: string, store: StoreData): any[] | undefined {
  const q = query.toLowerCase()
  const { students, faculty, courses } = store

  if (q.includes("student") || q.includes("gpa")) {
    const numMatch = q.match(/(\d+\.?\d*)/)
    if (numMatch) {
      const threshold = parseFloat(numMatch[1])
      if (q.includes("below") || q.includes("less")) {
        return students.filter(s => s.gpa <= threshold)
      }
      return students.filter(s => s.gpa >= threshold)
    }
    return students
  }

  if (q.includes("attendance")) {
    const numMatch = q.match(/(\d+)/)
    if (numMatch) {
      const threshold = parseInt(numMatch[1])
      if (q.includes("below") || q.includes("less")) {
        return students.filter(s => s.attendance <= threshold)
      }
      return students.filter(s => s.attendance >= threshold)
    }
    return students.filter(s => s.attendance < 75)
  }

  if (q.includes("faculty")) return faculty
  if (q.includes("course")) return courses

  return undefined
}

export async function routeQuery(query: string, store: StoreData, instructions?: string): Promise<RouteResult> {
  const agent = detectAgent(query)

  
  const chartData = buildChartFromQuery(query, store)

  
  const mutation = detectMutation(query, store)

  
  const dataRecords = buildDataContext(query, store)
  const { students, faculty, courses } = store
  const universityContext = `Students: ${students.length}, Faculty: ${faculty.length}, Courses: ${courses.length}`

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, agentName: agent, universityContext, dataRecords, instructions }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error((err as { error?: string }).error || `API error ${res.status}`)
    }

    const data = await res.json() as { response: string }
    const filteredData = getFilteredData(query, store)
    return { agent, response: data.response, chartData: chartData || undefined, mutation: mutation || undefined, data: filteredData }

  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Unknown error"
    console.error("[routeQuery] Error:", errMsg)

    const avg = (arr: number[]) => arr.length > 0 ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : "N/A"
    const fallbacks: Record<string, string> = {
      "Student Agent": `⚠️ **Ollama Offline** — Real data:\n\n📊 **${students.length}** students | Avg GPA: **${avg(students.map(s => s.gpa))}** | Avg Attendance: **${avg(students.map(s => s.attendance))}%**`,
      "Attendance Agent": `⚠️ **Ollama Offline** — Below 75%: **${students.filter(s => s.attendance < 75).length}** students`,
      "Faculty Agent": `⚠️ **Ollama Offline** — **${faculty.length}** faculty members`,
      "Courses Agent": `⚠️ **Ollama Offline** — **${courses.length}** courses`,
    }
    return {
      agent,
      response: fallbacks[agent] || `⚠️ Ollama offline. Error: ${errMsg}`,
      chartData: chartData || undefined,
      mutation: mutation || undefined,
    }
  }
}
