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

    // In a real implementation, you would close the OBS WebSocket connection here
    // For demo purposes, we'll just return a success response

    return NextResponse.json({ 
      message: 'Disconnected from OBS successfully',
      connection: {
        isConnected: false,
        scenes: [],
        streaming: false,
        recording: false
      }
    })
  } catch (error) {
    console.error('OBS disconnect error:', error)
    return NextResponse.json(
      { error: 'Failed to disconnect from OBS' },
      { status: 500 }
    )
  }
}