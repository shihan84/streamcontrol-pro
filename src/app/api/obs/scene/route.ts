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

    const { sceneName, action } = await request.json()

    if (!sceneName || !action) {
      return NextResponse.json(
        { error: 'Scene name and action are required' },
        { status: 400 }
      )
    }

    if (!['switch'].includes(action)) {
      return NextResponse.json(
        { error: 'Valid action (switch) is required' },
        { status: 400 }
      )
    }

    // In a real implementation, you would send scene commands to OBS via WebSocket
    // For demo purposes, we'll simulate the scene switch

    return NextResponse.json({ 
      message: `Scene switched to ${sceneName} successfully`,
      currentScene: sceneName
    })
  } catch (error) {
    console.error('OBS scene error:', error)
    return NextResponse.json(
      { error: 'Failed to switch scene' },
      { status: 500 }
    )
  }
}