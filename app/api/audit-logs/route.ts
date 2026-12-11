import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100
    })
    return NextResponse.json(logs)
  } catch (error) {
    console.error('Error fetching audit logs:', error)
    return NextResponse.json({ error: 'Failed to fetch audit logs' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const log = await prisma.auditLog.create({
      data: {
        logId: data.logId || `LOG${Date.now().toString().slice(-2)}`,
        action: data.action,
        description: data.description,
        agent: data.agent,
        user: data.user,
        timestamp: data.timestamp || new Date().toISOString().replace("T", " ").substring(0, 19),
        type: data.type,
        iconName: data.iconName,
      },
    })
    return NextResponse.json(log)
  } catch (error) {
    console.error('Error creating audit log:', error)
    return NextResponse.json({ error: 'Failed to save audit log' }, { status: 500 })
  }
}
