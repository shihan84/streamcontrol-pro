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

    const configs = await db.obsConfig.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ configs })
  } catch (error) {
    console.error('OBS configs GET error:', error)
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
    const { name, host, port, password } = await request.json()

    if (!name || !host || !port) {
      return NextResponse.json(
        { error: 'Name, host, and port are required' },
        { status: 400 }
      )
    }

    // Deactivate other configs if this one is set to active
    const config = await db.obsConfig.create({
      data: {
        name,
        host,
        port,
        password: password || null,
        userId
      }
    })

    return NextResponse.json({ config }, { status: 201 })
  } catch (error) {
    console.error('OBS configs POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}