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

    const { action } = await request.json()

    if (!action || !['start', 'stop'].includes(action)) {
      return NextResponse.json(
        { error: 'Valid action (start/stop) is required' },
        { status: 400 }
      )
    }

    // In a real implementation, you would send commands to OBS via WebSocket
    // For demo purposes, we'll simulate the action
    const isStreaming = action === 'start'

    return NextResponse.json({ 
      message: `Stream ${action}ed successfully`,
      streaming: isStreaming
    })
  } catch (error) {
    console.error('OBS stream error:', error)
    return NextResponse.json(
      { error: `Failed to ${action} stream` },
      { status: 500 }
    )
  }
}