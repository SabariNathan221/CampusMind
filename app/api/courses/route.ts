import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { code: 'asc' }
    })
    return NextResponse.json(courses)
  } catch (error) {
    console.error('Error fetching courses:', error)
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const course = await prisma.course.upsert({
      where: { code: data.code },
      update: {
        name: data.name,
        department: data.department,
        credits: data.credits,
        semester: data.semester,
        faculty: data.faculty,
        enrolled: data.enrolled,
        maxCapacity: data.maxCapacity,
        description: data.description,
      },
      create: {
        code: data.code,
        name: data.name,
        department: data.department,
        credits: data.credits,
        semester: data.semester,
        faculty: data.faculty,
        enrolled: data.enrolled,
        maxCapacity: data.maxCapacity,
        description: data.description,
      },
    })
    return NextResponse.json(course)
  } catch (error) {
    console.error('Error upserting course:', error)
    return NextResponse.json({ error: 'Failed to save course' }, { status: 500 })
  }
}
