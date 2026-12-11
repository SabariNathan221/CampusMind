import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const records = await prisma.customRecord.findMany({
      orderBy: { createdAt: 'desc' }
    })
    const parsedRecords = records.map((r: any) => ({
      ...JSON.parse(r.data),
      id: r.recordId,
      operationId: r.operationId
    }))
    return NextResponse.json(parsedRecords)
  } catch (error) {
    console.error('Error fetching custom records:', error)
    return NextResponse.json({ error: 'Failed to fetch records' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { id, operationId, ...rest } = data
    const record = await prisma.customRecord.upsert({
      where: { recordId: id },
      update: {
        operationId,
        data: JSON.stringify(rest),
      },
      create: {
        recordId: id,
        operationId,
        data: JSON.stringify(rest),
      },
    })
    return NextResponse.json(record)
  } catch (error) {
    console.error('Error upserting custom record:', error)
    return NextResponse.json({ error: 'Failed to save record' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await prisma.customRecord.delete({
      where: { recordId: id },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting custom record:', error)
    return NextResponse.json({ error: 'Failed to delete record' }, { status: 500 })
  }
}
