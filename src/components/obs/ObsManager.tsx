'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  Wifi, 
  WifiOff, 
  Settings, 
  Monitor, 
  Radio, 
  Video, 
  Plus, 
  Play, 
  Pause,
  Square,
  RefreshCw,
  AlertCircle
} from 'lucide-react'

interface ObsConfig {
  id: string
  name: string
  host: string
  port: number
  password?: string
  isActive: boolean
}

interface ObsScene {
  name: string
  isActive: boolean
  sources: ObsSource[]
}

interface ObsSource {
  name: string
  type: string
  isVisible: boolean
}

interface ObsConnection {
  isConnected: boolean
  version?: string
  scenes: ObsScene[]
  currentScene?: string
  streaming: boolean
  recording: boolean
}

export default function ObsManager() {
  const [configs, setConfigs] = useState<ObsConfig[]>([])
  const [selectedConfig, setSelectedConfig] = useState<ObsConfig | null>(null)
  const [connection, setConnection] = useState<ObsConnection>({ 
    isConnected: false, 
    scenes: [], 
    streaming: false, 
    recording: false 
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isAddConfigOpen, setIsAddConfigOpen] = useState(false)
  const [newConfig, setNewConfig] = useState({ 
    name: '', 
    host: 'localhost', 
    port: 4444, 
    password: '' 
  })

  useEffect(() => {
    fetchConfigs()
  }, [])

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/obs/configs')
      if (response.ok) {
        const data = await response.json()
        setConfigs(data.configs)
      }
    } catch (error) {
      console.error('Error fetching OBS configs:', error)
    }
  }

  const handleAddConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/obs/configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      })
      
      if (response.ok) {
        setIsAddConfigOpen(false)
        setNewConfig({ name: '', host: 'localhost', port: 4444, password: '' })
        fetchConfigs()
      } else {
        setError('Failed to add OBS configuration')
      }
    } catch (error) {
      setError('Failed to add OBS configuration')
    }
  }

  const handleConnect = async (config: ObsConfig) => {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch('/api/obs/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ configId: config.id })
      })
      
      if (response.ok) {
        const data = await response.json()
        setConnection(data.connection)
        setSelectedConfig(config)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to connect to OBS')
      }
    } catch (error) {
      setError('Failed to connect to OBS')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      const response = await fetch('/api/obs/disconnect', { method: 'POST' })
      if (response.ok) {
        setConnection({ isConnected: false, scenes: [], streaming: false, recording: false })
        setSelectedConfig(null)
      }
    } catch (error) {
      console.error('Error disconnecting from OBS:', error)
    }
  }

  const handleRefresh = async () => {
    if (!selectedConfig) return
    
    setIsLoading(true)
    try {
      const response = await fetch('/api/obs/status')
      if (response.ok) {
        const data = await response.json()
        setConnection(data.connection)
      }
    } catch (error) {
      console.error('Error refreshing OBS status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartStream = async () => {
    try {
      const response = await fetch('/api/obs/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' })
      })
      
      if (response.ok) {
        setConnection(prev => ({ ...prev, streaming: true }))
      }
    } catch (error) {
      setError('Failed to start stream')
    }
  }

  const handleStopStream = async () => {
    try {
      const response = await fetch('/api/obs/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'stop' })
      })
      
      if (response.ok) {
        setConnection(prev => ({ ...prev, streaming: false }))
      }
    } catch (error) {
      setError('Failed to stop stream')
    }
  }

  const handleSwitchScene = async (sceneName: string) => {
    try {
      const response = await fetch('/api/obs/scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneName, action: 'switch' })
      })
      
      if (response.ok) {
        setConnection(prev => ({
          ...prev,
          currentScene: sceneName,
          scenes: prev.scenes.map(scene => ({
            ...scene,
            isActive: scene.name === sceneName
          }))
        }))
      }
    } catch (error) {
      setError('Failed to switch scene')
    }
  }

  const handleToggleSource = async (sceneName: string, sourceName: string, isVisible: boolean) => {
    try {
      const response = await fetch('/api/obs/source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneName, sourceName, action: isVisible ? 'hide' : 'show' })
      })
      
      if (response.ok) {
        setConnection(prev => ({
          ...prev,
          scenes: prev.scenes.map(scene => {
            if (scene.name === sceneName) {
              return {
                ...scene,
                sources: scene.sources.map(source => 
                  source.name === sourceName 
                    ? { ...source, isVisible: !isVisible }
                    : source
                )
              }
            }
            return scene
          })
        }))
      }
    } catch (error) {
      setError('Failed to toggle source')
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Connection Status */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {connection.isConnected ? (
                <Wifi className="w-5 h-5 text-green-400" />
              ) : (
                <WifiOff className="w-5 h-5 text-red-400" />
              )}
              <CardTitle className="text-white">OBS Connection</CardTitle>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={connection.isConnected ? 'bg-green-600' : 'bg-red-600'}>
                {connection.isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              {connection.isConnected && (
                <Button size="sm" variant="outline" onClick={handleRefresh} disabled={isLoading}>
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </Button>
              )}
            </div>
          </div>
          {selectedConfig && (
            <CardDescription className="text-gray-400">
              Connected to {selectedConfig.name} ({selectedConfig.host}:{selectedConfig.port})
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {configs.map((config) => (
              <div key={config.id} className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant={selectedConfig?.id === config.id ? "default" : "outline"}
                  onClick={() => selectedConfig?.id === config.id ? handleDisconnect() : handleConnect(config)}
                  disabled={isLoading}
                >
                  {selectedConfig?.id === config.id ? (
                    <>
                      <WifiOff className="w-4 h-4 mr-2" />
                      Disconnect
                    </>
                  ) : (
                    <>
                      <Wifi className="w-4 h-4 mr-2" />
                      Connect
                    </>
                  )}
                </Button>
                <span className="text-white">{config.name}</span>
                <Badge className={config.isActive ? 'bg-green-600' : 'bg-gray-600'}>
                  {config.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            ))}
            <Dialog open={isAddConfigOpen} onOpenChange={setIsAddConfigOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Config
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add OBS Configuration</DialogTitle>
                  <DialogDescription>
                    Add a new OBS Studio connection configuration.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddConfig} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Configuration Name</Label>
                    <Input
                      id="name"
                      value={newConfig.name}
                      onChange={(e) => setNewConfig({ ...newConfig, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="host">Host</Label>
                    <Input
                      id="host"
                      value={newConfig.host}
                      onChange={(e) => setNewConfig({ ...newConfig, host: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="port">Port</Label>
                    <Input
                      id="port"
                      type="number"
                      value={newConfig.port}
                      onChange={(e) => setNewConfig({ ...newConfig, port: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password (Optional)</Label>
                    <Input
                      id="password"
                      type="password"
                      value={newConfig.password}
                      onChange={(e) => setNewConfig({ ...newConfig, password: e.target.value })}
                    />
                  </div>
                  <Button type="submit" className="w-full">Add Configuration</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {connection.isConnected && (
        <>
          {/* Stream Controls */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Stream Controls</CardTitle>
              <CardDescription className="text-gray-400">
                Control your streaming and recording
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={connection.streaming ? handleStopStream : handleStartStream}
                  className={connection.streaming ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}
                >
                  {connection.streaming ? (
                    <>
                      <Square className="w-4 h-4 mr-2" />
                      Stop Stream
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Start Stream
                    </>
                  )}
                </Button>
                <Badge className={connection.streaming ? 'bg-red-600' : 'bg-gray-600'}>
                  {connection.streaming ? 'LIVE' : 'OFFLINE'}
                </Badge>
                {connection.version && (
                  <span className="text-gray-400">OBS Studio {connection.version}</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Scene Management */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Scenes</CardTitle>
              <CardDescription className="text-gray-400">
                Manage your OBS scenes and sources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {connection.scenes.map((scene) => (
                  <Card key={scene.name} className={`bg-gray-700 border-gray-600 ${scene.isActive ? 'ring-2 ring-blue-500' : ''}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm text-white">{scene.name}</CardTitle>
                        {scene.isActive && <Badge className="bg-blue-600">Active</Badge>}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSwitchScene(scene.name)}
                          disabled={scene.isActive}
                          className="w-full"
                        >
                          Switch to Scene
                        </Button>
                        <div className="space-y-1">
                          <Label className="text-xs text-gray-400">Sources:</Label>
                          {scene.sources.map((source) => (
                            <div key={source.name} className="flex items-center justify-between">
                              <span className="text-xs text-gray-300 truncate">{source.name}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleToggleSource(scene.name, source.name, source.isVisible)}
                                className="h-6 w-6 p-0"
                              >
                                <div className={`w-2 h-2 rounded-full ${source.isVisible ? 'bg-green-400' : 'bg-gray-500'}`} />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}