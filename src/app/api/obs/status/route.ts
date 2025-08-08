import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // In a real implementation, you would query the actual OBS status via WebSocket
    // For demo purposes, we'll return mock data
    const mockConnection = {
      isConnected: true,
      version: '29.1.3',
      scenes: [
        {
          name: 'Starting Soon',
          isActive: true,
          sources: [
            { name: 'Camera', type: 'dshow_input', isVisible: true },
            { name: 'Overlay', type: 'image_source', isVisible: true },
            { name: 'Audio Input', type: 'wasapi_input_capture', isVisible: true }
          ]
        },
        {
          name: 'Live Stream',
          isActive: false,
          sources: [
            { name: 'Camera', type: 'dshow_input', isVisible: true },
            { name: 'Game Capture', type: 'game_capture', isVisible: true },
            { name: 'Lower Third', type: 'text_source', isVisible: false },
            { name: 'Audio Input', type: 'wasapi_input_capture', isVisible: true }
          ]
        },
        {
          name: 'BRB Screen',
          isActive: false,
          sources: [
            { name: 'BRB Image', type: 'image_source', isVisible: true },
            { name: 'Audio Input', type: 'wasapi_input_capture', isVisible: true }
          ]
        }
      ],
      currentScene: 'Starting Soon',
      streaming: false,
      recording: false
    }

    return NextResponse.json({ connection: mockConnection })
  } catch (error) {
    console.error('OBS status error:', error)
    return NextResponse.json(
      { error: 'Failed to get OBS status' },
      { status: 500 }
    )
  }
}