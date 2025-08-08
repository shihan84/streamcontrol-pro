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

    const graphics = await db.graphic.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ graphics })
  } catch (error) {
    console.error('Graphics GET error:', error)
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
    const { name, type } = await request.json()

    if (!name || !type) {
      return NextResponse.json(
        { error: 'Name and type are required' },
        { status: 400 }
      )
    }

    // Create default content based on type
    const defaultContent = {
      text: name,
      fontSize: 24,
      color: '#ffffff',
      backgroundColor: '#000000',
      position: { x: 50, y: 50 },
      size: { width: 300, height: 100 }
    }

    const graphic = await db.graphic.create({
      data: {
        name,
        type,
        content: JSON.stringify(defaultContent),
        userId
      }
    })

    return NextResponse.json({ graphic }, { status: 201 })
  } catch (error) {
    console.error('Graphics POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}