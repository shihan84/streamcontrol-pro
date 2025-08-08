import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { sceneName, sourceName, action } = await request.json()

    if (!sceneName || !sourceName || !action) {
      return NextResponse.json(
        { error: 'Scene name, source name, and action are required' },
        { status: 400 }
      )
    }

    if (!['show', 'hide'].includes(action)) {
      return NextResponse.json(
        { error: 'Valid action (show/hide) is required' },
        { status: 400 }
      )
    }

    // In a real implementation, you would send source commands to OBS via WebSocket
    // For demo purposes, we'll simulate the source visibility toggle
    const isVisible = action === 'show'

    return NextResponse.json({ 
      message: `Source ${sourceName} ${action}ed successfully`,
      sourceName,
      isVisible
    })
  } catch (error) {
    console.error('OBS source error:', error)
    return NextResponse.json(
      { error: `Failed to ${action} source` },
      { status: 500 }
    )
  }
}