import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const records = await prisma.attendanceRecord.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(records)
  } catch (error) {
    console.error('Error fetching attendance:', error)
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const record = await prisma.attendanceRecord.create({
      data: {
        attendanceId: data.attendanceId || `ATT${Date.now().toString().slice(-4)}`,
        studentId: data.studentId,
        studentName: data.studentName,
        courseName: data.course || data.courseName,
        courseCode: data.courseCode,
        date: data.date,
        status: data.status,
        totalClasses: data.totalClasses,
        attended: data.attended,
        percentage: data.percentage,
      },
    })
    return NextResponse.json(record)
  } catch (error) {
    console.error('Error creating attendance record:', error)
    return NextResponse.json({ error: 'Failed to save attendance' }, { status: 500 })
  }
}
