import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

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
    const { configId } = await request.json()

    if (!configId) {
      return NextResponse.json(
        { error: 'Config ID is required' },
        { status: 400 }
      )
    }

    // Get the OBS configuration
    const config = await db.obsConfig.findFirst({
      where: { id: configId, userId }
    })

    if (!config) {
      return NextResponse.json(
        { error: 'OBS configuration not found' },
        { status: 404 }
      )
    }

    // Simulate OBS connection (in a real implementation, you would connect to OBS WebSocket here)
    // For demo purposes, we'll simulate a successful connection with mock data
    const mockScenes = [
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
    ]

    const connection = {
      isConnected: true,
      version: '29.1.3',
      scenes: mockScenes,
      currentScene: 'Starting Soon',
      streaming: false,
      recording: false
    }

    // Store the active connection in memory (in a real app, you'd use a session or database)
    // For demo purposes, we'll just return the connection data

    return NextResponse.json({ connection })
  } catch (error) {
    console.error('OBS connect error:', error)
    return NextResponse.json(
      { error: 'Failed to connect to OBS' },
      { status: 500 }
    )
  }
}