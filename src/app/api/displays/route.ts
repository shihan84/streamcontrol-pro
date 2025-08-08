import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = sessionCookie.value

    // In a real implementation, you would fetch displays from a database
    // For now, we'll return mock data
    const mockDisplays = [
      {
        id: 'display-1',
        name: 'Main Lower Third',
        type: 'LOWER_THIRD',
        url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/display/display-1`,
        isActive: true
      },
      {
        id: 'display-2',
        type: 'TICKER',
        name: 'News Ticker',
        url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/display/display-2`,
        isActive: true
      }
    ]

    return NextResponse.json({ displays: mockDisplays })
  } catch (error) {
    console.error('Displays GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = sessionCookie.value
    const { name, graphicId } = await request.json()

    if (!name || !graphicId) {
      return NextResponse.json(
        { error: 'Name and graphic ID are required' },
        { status: 400 }
      )
    }

    // Get the graphic to determine the type
    const graphic = await db.graphic.findFirst({
      where: { id: graphicId, userId }
    })

    if (!graphic) {
      return NextResponse.json(
        { error: 'Graphic not found' },
        { status: 404 }
      )
    }

    // Create a new display (mock implementation)
    const displayId = `display-${Date.now()}`
    const display = {
      id: displayId,
      name,
      type: graphic.type,
      url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/display/${displayId}`,
      isActive: true
    }

    return NextResponse.json({ display }, { status: 201 })
  } catch (error) {
    console.error('Displays POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}