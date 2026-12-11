import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const agents = await prisma.customAgent.findMany({
      orderBy: { createdAt: 'desc' }
    })
    const parsedAgents = agents.map((a: any) => ({
      ...a,
      capabilities: JSON.parse(a.capabilities)
    }))
    return NextResponse.json(parsedAgents)
  } catch (error) {
    console.error('Error fetching custom agents:', error)
    return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const agent = await prisma.customAgent.upsert({
      where: { agentId: data.id },
      update: {
        name: data.name,
        capabilities: JSON.stringify(data.capabilities),
        instructions: data.instructions,
        iconName: data.iconName,
      },
      create: {
        agentId: data.id,
        name: data.name,
        capabilities: JSON.stringify(data.capabilities),
        instructions: data.instructions,
        iconName: data.iconName,
      },
    })
    return NextResponse.json(agent)
  } catch (error) {
    console.error('Error upserting custom agent:', error)
    return NextResponse.json({ error: 'Failed to save agent' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await prisma.customAgent.delete({
      where: { agentId: id },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting custom agent:', error)
    return NextResponse.json({ error: 'Failed to delete agent' }, { status: 500 })
  }
}
