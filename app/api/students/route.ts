import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(students)
  } catch (error) {
    console.error('Error fetching students:', error)
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const student = await prisma.student.upsert({
      where: { studentId: data.studentId || data.id },
      update: {
        name: data.name,
        department: data.department,
        year: data.year,
        gpa: data.gpa,
        attendance: data.attendance,
        email: data.email,
        phone: data.phone,
        joinYear: data.joinYear,
      },
      create: {
        studentId: data.id || data.studentId,
        name: data.name,
        department: data.department,
        year: data.year,
        gpa: data.gpa,
        attendance: data.attendance,
        email: data.email,
        phone: data.phone,
        joinYear: data.joinYear,
      },
    })
    return NextResponse.json(student)
  } catch (error) {
    console.error('Error upserting student:', error)
    return NextResponse.json({ error: 'Failed to save student' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await prisma.student.delete({
      where: { studentId: id },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting student:', error)
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 })
  }
}
