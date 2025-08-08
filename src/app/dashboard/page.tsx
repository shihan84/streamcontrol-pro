'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Video, 
  Settings, 
  Users, 
  BarChart3, 
  Play, 
  Pause, 
  Square, 
  Radio,
  Shield,
  LogOut
} from 'lucide-react'
import GraphicsManager from '@/components/graphics/GraphicsManager'

interface User {
  id: string
  email: string
  name?: string
  role: string
  subscription?: {
    plan: string
    status: string
    endDate?: string
  }
}

interface StreamingSession {
  id: string
  title: string
  status: string
  startedAt?: string
  endedAt?: string
  createdAt: string
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [sessions, setSessions] = useState<StreamingSession[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchUserData()
    fetchSessions()
  }, [])

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include' // Important for cookies
      })
      console.log('Auth me response status:', response.status)
      if (response.ok) {
        const userData = await response.json()
        console.log('User data:', userData)
        setUser(userData.user)
      } else {
        console.error('Failed to fetch user data:', response.status)
        const errorData = await response.json()
        console.error('Error data:', errorData)
        // Only redirect if we get a 401, otherwise show error
        if (response.status === 401) {
          window.location.href = '/'
        } else {
          setError('Authentication error. Please try again.')
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      setError('Network error. Please check your connection.')
    }
  }

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/sessions', {
        credentials: 'include' // Important for cookies
      })
      if (response.ok) {
        const data = await response.json()
        setSessions(data.sessions)
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartStream = async () => {
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Important for cookies
        body: JSON.stringify({ title: 'Live Stream' })
      })
      
      if (response.ok) {
        fetchSessions()
      }
    } catch (error) {
      setError('Failed to start stream')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { 
        method: 'POST',
        credentials: 'include' // Important for cookies
      })
      window.location.href = '/'
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'BASIC': return 'bg-green-600'
      case 'PRO': return 'bg-blue-600'
      case 'ENTERPRISE': return 'bg-purple-600'
      default: return 'bg-gray-600'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-600'
      case 'LIVE': return 'bg-red-600'
      case 'OFFLINE': return 'bg-gray-600'
      case 'ENDED': return 'bg-blue-600'
      default: return 'bg-gray-600'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Navigation */}
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Video className="w-8 h-8 text-blue-400" />
              <span className="text-2xl font-bold text-white">StreamControl Pro</span>
            </div>
            <div className="flex items-center space-x-4">
              {user && (
                <div className="flex items-center space-x-2">
                  <span className="text-white">{user.name || user.email}</span>
                  {user.subscription && (
                    <Badge className={`${getPlanColor(user.subscription.plan)} text-white`}>
                      {user.subscription.plan}
                    </Badge>
                  )}
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name || user?.email}!
          </h1>
          <p className="text-gray-400">
            Manage your streaming graphics and control your live broadcasts
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Live Sessions
              </CardTitle>
              <Radio className="h-4 w-4 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {sessions.filter(s => s.status === 'LIVE').length}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Total Sessions
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{sessions.length}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Subscription
              </CardTitle>
              <Shield className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {user?.subscription?.plan || 'FREE'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="graphics" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="graphics" className="text-white">
              <Settings className="w-4 h-4 mr-2" />
              Graphics
            </TabsTrigger>
            <TabsTrigger value="streaming" className="text-white">
              <Radio className="w-4 h-4 mr-2" />
              Streaming
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-white">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="graphics" className="space-y-6">
            <GraphicsManager />
          </TabsContent>

          <TabsContent value="streaming" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Streaming Sessions</h2>
              <Button onClick={handleStartStream} className="bg-red-600 hover:bg-red-700">
                <Play className="w-4 h-4 mr-2" />
                Start Stream
              </Button>
            </div>

            <div className="space-y-4">
              {sessions.map((session) => (
                <Card key={session.id} className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white">{session.title}</CardTitle>
                      <Badge className={`${getStatusColor(session.status)} text-white`}>
                        {session.status}
                      </Badge>
                    </div>
                    <CardDescription className="text-gray-400">
                      Started: {session.startedAt ? new Date(session.startedAt).toLocaleString() : 'Not started'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-2">
                      {session.status === 'OFFLINE' && (
                        <Button size="sm" className="bg-red-600 hover:bg-red-700">
                          <Play className="w-4 h-4 mr-2" />
                          Start
                        </Button>
                      )}
                      {session.status === 'LIVE' && (
                        <Button size="sm" variant="outline">
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </Button>
                      )}
                      {session.status === 'LIVE' && (
                        <Button size="sm" variant="destructive">
                          <Square className="w-4 h-4 mr-2" />
                          Stop
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        <Settings className="w-4 h-4 mr-2" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Settings</h2>
            
            {/* Browser Graphics Settings */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Browser Graphics Settings</CardTitle>
                <CardDescription className="text-gray-400">
                  Configure settings for browser-based graphics output
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="defaultFontSize">Default Font Size</Label>
                  <Input 
                    id="defaultFontSize" 
                    type="number" 
                    defaultValue="24" 
                    className="bg-gray-700 border-gray-600 text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultTextColor">Default Text Color</Label>
                  <Input 
                    id="defaultTextColor" 
                    type="color" 
                    defaultValue="#ffffff" 
                    className="bg-gray-700 border-gray-600" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultBgColor">Default Background Color</Label>
                  <Input 
                    id="defaultBgColor" 
                    type="color" 
                    defaultValue="#000000" 
                    className="bg-gray-700 border-gray-600" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="refreshInterval">Auto-refresh Interval (seconds)</Label>
                  <Input 
                    id="refreshInterval" 
                    type="number" 
                    defaultValue="5" 
                    className="bg-gray-700 border-gray-600 text-white" 
                  />
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Save Graphics Settings
                </Button>
              </CardContent>
            </Card>

            {/* Account Settings */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Account Settings</CardTitle>
                <CardDescription className="text-gray-400">
                  Manage your account preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input id="name" defaultValue={user?.name || ''} className="bg-gray-700 border-gray-600 text-white" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" defaultValue={user?.email || ''} className="bg-gray-700 border-gray-600 text-white" />
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Update Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}