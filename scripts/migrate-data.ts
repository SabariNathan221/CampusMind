import 'dotenv/config'
import { prisma } from '../lib/prisma'
import { STUDENTS } from '../lib/data/students'
import { FACULTY } from '../lib/data/faculty'
import { COURSES } from '../lib/data/courses'

async function migrateData() {
  console.log('Starting data migration...')

  try {
    
    console.log('Clearing existing data...')
    await prisma.attendanceRecord.deleteMany()
    await prisma.auditLog.deleteMany()
    await prisma.customRecord.deleteMany()
    await prisma.customAgent.deleteMany()
    await prisma.student.deleteMany()
    await prisma.faculty.deleteMany()
    await prisma.course.deleteMany()

    
    console.log('Inserting students...')
    const studentInserts = STUDENTS.map(student => ({
      studentId: student.id,
      name: student.name,
      department: student.department,
      year: student.year,
      gpa: student.gpa,
      attendance: student.attendance,
      email: student.email,
      phone: student.phone,
      joinYear: student.joinYear,
    }))
    await prisma.student.createMany({ data: studentInserts })
    console.log(`Inserted ${studentInserts.length} students`)

    
    console.log('Inserting faculty...')
    const facultyInserts = FACULTY.map(faculty => ({
      facultyId: faculty.id,
      name: faculty.name,
      department: faculty.department,
      designation: faculty.designation,
      subjects: JSON.stringify(faculty.subjects),
      experience: faculty.experience,
      rating: faculty.rating,
      email: faculty.email,
      phone: faculty.phone,
      qualification: faculty.qualification,
    }))
    await prisma.faculty.createMany({ data: facultyInserts })
    console.log(`Inserted ${facultyInserts.length} faculty members`)

    
    console.log('Inserting courses...')
    const courseInserts = COURSES.map(course => ({
      code: course.code,
      name: course.name,
      department: course.department,
      credits: course.credits,
      semester: course.semester,
      faculty: course.faculty,
      enrolled: course.enrolled,
      maxCapacity: course.maxCapacity,
      description: course.description,
    }))
    await prisma.course.createMany({ data: courseInserts })
    console.log(`Inserted ${courseInserts.length} courses`)

    
    console.log('Generating attendance records...')
    const attendanceRecords = []
    const students = await prisma.student.findMany({ take: 200 }) 
    const courses = await prisma.course.findMany()

    for (const student of students) {
      const deptCourses = courses.filter(c => c.department === student.department)
      const coursesToUse = deptCourses.length > 0 ? deptCourses.slice(0, 2) : courses.slice(0, 1)

      for (const course of coursesToUse) {
        const totalClasses = 40 + (attendanceRecords.length % 10)
        const attended = Math.round(totalClasses * (student.attendance / 100))
        const percentage = Math.round((attended / totalClasses) * 100)

        attendanceRecords.push({
          attendanceId: `ATT${String(attendanceRecords.length + 1).padStart(4, "0")}`,
          studentId: student.studentId,
          studentName: student.name,
          courseName: course.name,
          courseCode: course.code,
          date: new Date().toISOString().split("T")[0],
          status: percentage >= 75 ? "Present" : "Absent",
          totalClasses,
          attended,
          percentage: percentage,
        })
      }
    }

    await prisma.attendanceRecord.createMany({ data: attendanceRecords })
    console.log(`Inserted ${attendanceRecords.length} attendance records`)

    
    console.log('Inserting audit logs...')
    const auditLogs = [
      {
        logId: "LOG01",
        action: "System Initialized",
        description: "DRS² AI Control Center bootstrapped.",
        agent: "System",
        user: "Admin",
        timestamp: new Date(Date.now() - 86400000).toISOString().replace("T", " ").substring(0, 19),
        type: "create",
        iconName: "Bot"
      },
      {
        logId: "LOG02",
        action: "Course Created",
        description: "New course 'Advanced Machine Learning' added.",
        agent: "Courses Agent",
        user: "Dean",
        timestamp: new Date(Date.now() - 40400000).toISOString().replace("T", " ").substring(0, 19),
        type: "create",
        iconName: "BookOpen"
      },
      {
        logId: "LOG03",
        action: "Report Generated",
        description: "GPA distribution report generated.",
        agent: "Analytics Agent",
        user: "HOD",
        timestamp: new Date(Date.now() - 36400000).toISOString().replace("T", " ").substring(0, 19),
        type: "export",
        iconName: "Download"
      },
      {
        logId: "LOG04",
        action: "Attendance Alert Triggered",
        description: "5 students flagged for attendance below 75%",
        agent: "Attendance Agent",
        user: "System",
        timestamp: new Date(Date.now() - 16400000).toISOString().replace("T", " ").substring(0, 19),
        type: "alert",
        iconName: "ClipboardCheck"
      },
      {
        logId: "LOG05",
        action: "Bulk Import Completed",
        description: "Imported 150 new student records.",
        agent: "Student Agent",
        user: "Admin",
        timestamp: new Date(Date.now() - 3600000).toISOString().replace("T", " ").substring(0, 19),
        type: "create",
        iconName: "UserPlus"
      },
    ]

    await prisma.auditLog.createMany({ data: auditLogs })
    console.log(`Inserted ${auditLogs.length} audit logs`)

    console.log('Data migration completed successfully!')

  } catch (error) {
    console.error('Error during data migration:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}


migrateData()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })