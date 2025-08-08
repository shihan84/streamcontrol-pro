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

    const sessions = await db.streamingSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ sessions })
  } catch (error) {
    console.error('Sessions GET error:', error)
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
    const { title } = await request.json()

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    // Check if there's already a live session
    const existingLiveSession = await db.streamingSession.findFirst({
      where: { 
        userId, 
        status: 'LIVE' 
      }
    })

    if (existingLiveSession) {
      return NextResponse.json(
        { error: 'You already have a live session' },
        { status: 400 }
      )
    }

    const session = await db.streamingSession.create({
      data: {
        title,
        userId,
        status: 'OFFLINE',
        streamKey: `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        serverUrl: 'rtmp://localhost:1935/live'
      }
    })

    return NextResponse.json({ session }, { status: 201 })
  } catch (error) {
    console.error('Sessions POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}