"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import { Student, STUDENTS } from "./students"
import { Faculty, FACULTY } from "./faculty"
import { Course, COURSES } from "./courses"
import { LucideIcon, UserPlus, FileText, BarChart3, Edit, Trash2, BookOpen, ClipboardCheck, Download, Bot } from "lucide-react"

export interface AttendanceRecord {
  [key: string]: unknown
  id: string
  studentId: string
  studentName: string
  course: string
  courseCode: string
  date: string
  status: "Present" | "Absent" | "OD"
  totalClasses: number
  attended: number
  percentage: number
}

export interface AuditLog {
  id: string
  action: string
  description: string
  agent: string
  user: string
  timestamp: string
  type: "create" | "update" | "delete" | "export" | "alert" | "analytics"
  iconName: string 
}

export interface CustomOperationField {
  name: string
  type: "text" | "number" | "date"
}

export interface CustomOperation {
  name: string
  fields: CustomOperationField[]
}

export interface CustomAgent {
  id: string
  name: string
  capabilities: string[]
  instructions: string
  iconName: string
  operations?: CustomOperation[]
}

export interface CustomRecord {
  id: string
  operationId: string 
  [key: string]: unknown
}

function generateAttendanceFromStudents(students: Student[], courses: Course[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = []
  let idx = 0

  
  for (const student of students.slice(0, 200)) { 
    const deptCourses = courses.filter(c => c.department === student.department)
    const coursesToUse = deptCourses.length > 0 ? deptCourses.slice(0, 2) : courses.slice(0, 1)

    for (const course of coursesToUse) {
      const totalClasses = 40 + (idx % 10)
      const attended = Math.round(totalClasses * (student.attendance / 100))
      const percentage = Math.round((attended / totalClasses) * 100)

      records.push({
        id: `ATT${String(records.length + 1).padStart(4, "0")}`,
        studentId: student.id,
        studentName: student.name,
        course: course.name,
        courseCode: course.code,
        date: new Date().toISOString().split("T")[0],
        status: percentage >= 75 ? "Present" : "Absent",
        totalClasses,
        attended,
        percentage,
      })
      idx++
    }
  }
  return records
}

interface StoreData {
  students: Student[]
  faculty: Faculty[]
  courses: Course[]
  attendance: AttendanceRecord[]
  addStudent: (s: Omit<Student, "id">) => Student
  updateStudent: (id: string, updates: Partial<Student>) => void
  deleteStudent: (id: string) => void
  addFaculty: (f: Omit<Faculty, "id">) => Faculty
  updateFaculty: (id: string, updates: Partial<Faculty>) => void
  deleteFaculty: (id: string) => void
  addCourse: (c: Omit<Course, "code">) => Course
  updateCourse: (code: string, updates: Partial<Course>) => void
  recordAttendance: (r: Omit<AttendanceRecord, "id">) => void
  auditLogs: AuditLog[]
  addAuditLog: (log: Omit<AuditLog, "id" | "timestamp">) => void
  customAgents: CustomAgent[]
  addCustomAgent: (agent: Omit<CustomAgent, "id">) => CustomAgent
  deleteCustomAgent: (id: string) => void
  customRecords: CustomRecord[]
  addCustomRecord: (record: Omit<CustomRecord, "id">) => CustomRecord
  updateCustomRecord: (id: string, updates: Partial<CustomRecord>) => void
  deleteCustomRecord: (id: string) => void
}

const StoreContext = createContext<StoreData | null>(null)

const STORAGE_KEY = "campusmind_store"

function loadFromStorage() {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function saveToStorage(data: { students: Student[]; faculty: Faculty[]; courses: Course[]; attendance: AttendanceRecord[]; auditLogs: AuditLog[]; customAgents: CustomAgent[]; customRecords: CustomRecord[] }) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

function getNextId<T>(items: T[], prefix: string, idField: keyof T = "id" as keyof T, padding: number = 3) {
  let maxNum = 0;
  for (const item of items) {
    const idStr = String(item[idField] || "");
    if (idStr.startsWith(prefix)) {
      const numStr = idStr.substring(prefix.length);
      const num = parseInt(numStr, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `${prefix}${(maxNum + 1).toString().padStart(padding, "0")}`;
}

function getCoursePrefix(department: string) {
  const d = department.toLowerCase();
  if (d.includes("computer")) return "CS";
  if (d.includes("civil")) return "CE";
  if (d.includes("mechanical")) return "ME";
  if (d.includes("electrical")) return "EE";
  if (d.includes("information")) return "IT";
  const words = department.split(" ").filter(w => w.length > 0);
  return words.length > 1 ? words.map(w => w[0]).join("").toUpperCase() : department.substring(0, 3).toUpperCase();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([])
  const [faculty, setFaculty] = useState<Faculty[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [customAgents, setCustomAgents] = useState<CustomAgent[]>([])
  const [customRecords, setCustomRecords] = useState<CustomRecord[]>([])
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    async function initStore() {
      try {
        async function fetchArray<T>(url: string): Promise<T[]> {
          try {
            const response = await fetch(url)
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`)

            const data: unknown = await response.json()
            if (!Array.isArray(data)) throw new Error('Expected an array response')

            return data as T[]
          } catch (error) {
            console.error(`Failed to load ${url}:`, error)
            return []
          }
        }

        const [studentsData, facultyData, coursesData, attendanceData, auditLogsData] = await Promise.all([
          fetchArray<Student>('/api/students'),
          fetchArray<Faculty>('/api/faculty'),
          fetchArray<Course>('/api/courses'),
          fetchArray<AttendanceRecord>('/api/attendance'),
          fetchArray<AuditLog>('/api/audit-logs')
        ])

        setStudents(studentsData)
        setFaculty(facultyData)
        setCourses(coursesData)
        setAttendance(attendanceData)
        setAuditLogs(auditLogsData)
        setInitialized(true)
      } catch (error) {
        console.error('Failed to initialize store:', error)
        setInitialized(true)
      }
    }
    initStore()
  }, [])

  const addStudent = useCallback((data: Omit<Student, "id">): Student => {
    const newId = getNextId(students, "STU", "id", 3);
    const newStudent: Student = { ...data, id: newId } as Student
    
    setStudents(prev => [newStudent, ...prev])
    
    fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudent)
    }).catch(err => console.error('Failed to sync student:', err))

    return newStudent
  }, [students])

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => {
      const student = prev.find(s => s.id === id)
      if (!student) return prev
      const updatedStudent = { ...student, ...updates }
      
      fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedStudent)
      }).catch(err => console.error('Failed to update student:', err))

      return prev.map(s => s.id === id ? updatedStudent : s)
    })
  }, [])

  const deleteStudent = useCallback((id: string) => {
    setStudents(prev => {
      const updated = prev.filter(s => s.id !== id)
      fetch(`/api/students?id=${id}`, { method: 'DELETE' })
        .catch(err => console.error('Failed to delete student:', err))
      return updated
    })
  }, [])

  const addFaculty = useCallback((data: Omit<Faculty, "id">): Faculty => {
    const newId = getNextId(faculty, "FAC", "id", 3);
    const newFaculty: Faculty = { ...data, id: newId } as Faculty
    
    setFaculty(prev => [newFaculty, ...prev])
    
    fetch('/api/faculty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newFaculty)
    }).catch(err => console.error('Failed to sync faculty:', err))

    return newFaculty
  }, [faculty])

  const updateFaculty = useCallback((id: string, updates: Partial<Faculty>) => {
    setFaculty(prev => {
      const f = prev.find(item => item.id === id)
      if (!f) return prev
      const updatedFaculty = { ...f, ...updates }

      fetch('/api/faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFaculty)
      }).catch(err => console.error('Failed to update faculty:', err))

      return prev.map(item => item.id === id ? updatedFaculty : item)
    })
  }, [])

  const deleteFaculty = useCallback((id: string) => {
    setFaculty(prev => {
      const updated = prev.filter(f => f.id !== id)
      fetch(`/api/faculty?id=${id}`, { method: 'DELETE' })
        .catch(err => console.error('Failed to delete faculty:', err))
      return updated
    })
  }, [])

  const addCourse = useCallback((data: Omit<Course, "code">): Course => {
    const prefix = getCoursePrefix((data.department as string) || "");
    const newCode = getNextId(courses, prefix, "code", 3);
    const newCourse: Course = { ...data, code: newCode } as Course
    
    setCourses(prev => [newCourse, ...prev])
    
    fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCourse)
    }).catch(err => console.error('Failed to sync course:', err))

    return newCourse
  }, [courses])

  const updateCourse = useCallback((code: string, updates: Partial<Course>) => {
    setCourses(prev => {
      const course = prev.find(c => c.code === code)
      if (!course) return prev
      const updatedCourse = { ...course, ...updates }

      fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCourse)
      }).catch(err => console.error('Failed to update course:', err))

      return prev.map(c => c.code === code ? updatedCourse : c)
    })
  }, [])

  const recordAttendance = useCallback((data: Omit<AttendanceRecord, "id">) => {
    const newId = getNextId(attendance, "ATT", "id", 4);
    const newRecord: AttendanceRecord = { ...data, id: newId } as AttendanceRecord
    
    setAttendance(prev => [newRecord, ...prev])
    
    fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord)
    }).catch(err => console.error('Failed to sync attendance:', err))
  }, [attendance])

  const addAuditLog = useCallback((data: Omit<AuditLog, "id" | "timestamp">) => {
    const newId = getNextId(auditLogs, "LOG", "id", 2);
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const newLog: AuditLog = { ...data, id: newId, timestamp }

    setAuditLogs(prev => [newLog, ...prev])

    fetch('/api/audit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLog)
    }).catch(err => console.error('Failed to sync audit log:', err))
  }, [auditLogs])

  const addCustomAgent = useCallback((data: Omit<CustomAgent, "id">): CustomAgent => {
    const newAgent: CustomAgent = { ...data, id: data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") }
    setCustomAgents(prev => {
      const updated = [...prev, newAgent]
      fetch('/api/custom-agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAgent)
      }).catch(err => console.error('Failed to sync agent:', err))
      return updated
    })
    return newAgent
  }, [])

  const deleteCustomAgent = useCallback((id: string) => {
    setCustomAgents(prev => {
      const updated = prev.filter(a => a.id !== id)
      fetch(`/api/custom-agents?id=${id}`, { method: 'DELETE' })
        .catch(err => console.error('Failed to delete agent:', err))
      return updated
    })
  }, [])

  const addCustomRecord = useCallback((data: Omit<CustomRecord, "id">): CustomRecord => {
    const newId = getNextId(customRecords, "REC", "id", 6);
    const newRecord: CustomRecord = { ...data, id: newId } as CustomRecord
    setCustomRecords(prev => {
      const updated = [newRecord, ...prev]
      fetch('/api/custom-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecord)
      }).catch(err => console.error('Failed to sync record:', err))
      return updated
    })
    return newRecord
  }, [customRecords])

  const updateCustomRecord = useCallback((id: string, updates: Partial<CustomRecord>) => {
    setCustomRecords(prev => {
      const record = prev.find(r => r.id === id)
      if (!record) return prev
      const updatedRecord = { ...record, ...updates }
      
      fetch('/api/custom-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedRecord)
      }).catch(err => console.error('Failed to update record:', err))

      return prev.map(r => r.id === id ? updatedRecord : r)
    })
  }, [])

  const deleteCustomRecord = useCallback((id: string) => {
    setCustomRecords(prev => {
      const updated = prev.filter(r => r.id !== id)
      fetch(`/api/custom-records?id=${id}`, { method: 'DELETE' })
        .catch(err => console.error('Failed to delete record:', err))
      return updated
    })
  }, [])

  if (!initialized) return null

  return (
    <StoreContext.Provider value={{
      students, faculty, courses, attendance, auditLogs, customAgents, customRecords,
      addStudent, updateStudent, deleteStudent,
      addFaculty, updateFaculty, deleteFaculty,
      addCourse, updateCourse,
      recordAttendance, addAuditLog, addCustomAgent, deleteCustomAgent,
      addCustomRecord, updateCustomRecord, deleteCustomRecord
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore(): StoreData {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}
