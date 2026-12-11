import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const faculty = await prisma.faculty.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    const parsedFaculty = faculty.map((f: any) => ({
      ...f,
      subjects: JSON.parse(f.subjects as string)
    }))
    return NextResponse.json(parsedFaculty)
  } catch (error) {
    console.error('Error fetching faculty:', error)
    return NextResponse.json({ error: 'Failed to fetch faculty' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const faculty = await prisma.faculty.upsert({
      where: { facultyId: data.facultyId || data.id },
      update: {
        name: data.name,
        department: data.department,
        designation: data.designation,
        subjects: JSON.stringify(data.subjects),
        experience: data.experience,
        rating: data.rating,
        email: data.email,
        phone: data.phone,
        qualification: data.qualification,
      },
      create: {
        facultyId: data.id || data.facultyId,
        name: data.name,
        department: data.department,
        designation: data.designation,
        subjects: JSON.stringify(data.subjects),
        experience: data.experience,
        rating: data.rating,
        email: data.email,
        phone: data.phone,
        qualification: data.qualification,
      },
    })
    return NextResponse.json(faculty)
  } catch (error) {
    console.error('Error upserting faculty:', error)
    return NextResponse.json({ error: 'Failed to save faculty' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await prisma.faculty.delete({
      where: { facultyId: id },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting faculty:', error)
    return NextResponse.json({ error: 'Failed to delete faculty' }, { status: 500 })
  }
}
