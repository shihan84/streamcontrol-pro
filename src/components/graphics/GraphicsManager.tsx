'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  LayoutTemplate, 
  Plus, 
  Settings, 
  Eye, 
  Copy, 
  ExternalLink,
  Monitor,
  Type,
  Image as ImageIcon,
  Palette,
  Play,
  Square
} from 'lucide-react'

interface Graphic {
  id: string
  name: string
  type: string
  content: string
  isActive: boolean
  createdAt: string
}

interface GraphicTemplate {
  id: string
  name: string
  type: string
  preview: string
  description: string
}

export default function GraphicsManager() {
  const [graphics, setGraphics] = useState<Graphic[]>([])
  const [selectedGraphic, setSelectedGraphic] = useState<Graphic | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newGraphic, setNewGraphic] = useState({ 
    name: '', 
    type: 'LOWER_THIRD', 
    text: 'Sample Text',
    fontSize: 24,
    color: '#ffffff',
    backgroundColor: '#000000'
  })
  const [copiedUrl, setCopiedUrl] = useState('')

  useEffect(() => {
    fetchGraphics()
  }, [])

  const fetchGraphics = async () => {
    try {
      const response = await fetch('/api/graphics', {
        credentials: 'include' // Important for cookies
      })
      if (response.ok) {
        const data = await response.json()
        setGraphics(data.graphics)
      }
    } catch (error) {
      console.error('Error fetching graphics:', error)
    }
  }

  const handleCreateGraphic = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const content = {
        text: newGraphic.text,
        fontSize: newGraphic.fontSize,
        color: newGraphic.color,
        backgroundColor: newGraphic.backgroundColor,
        position: { x: 50, y: 50 },
        size: { width: 400, height: 100 }
      }

      const response = await fetch('/api/graphics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Important for cookies
        body: JSON.stringify({
          name: newGraphic.name,
          type: newGraphic.type,
          content: JSON.stringify(content)
        })
      })
      
      if (response.ok) {
        setIsCreateOpen(false)
        setNewGraphic({ 
          name: '', 
          type: 'LOWER_THIRD', 
          text: 'Sample Text',
          fontSize: 24,
          color: '#ffffff',
          backgroundColor: '#000000'
        })
        fetchGraphics()
      }
    } catch (error) {
      console.error('Error creating graphic:', error)
    }
  }

  const getPreviewUrl = (graphicId: string) => {
    return `${window.location.origin}/graphics/${graphicId}`
  }

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(''), 2000)
    } catch (error) {
      console.error('Error copying to clipboard:', error)
    }
  }

  const openInNewWindow = (url: string) => {
    window.open(url, '_blank', 'width=800,height=600')
  }

  const templates: GraphicTemplate[] = [
    {
      id: '1',
      name: 'Lower Third',
      type: 'LOWER_THIRD',
      preview: '/templates/lower-third.png',
      description: 'Classic lower third with name and title'
    },
    {
      id: '2',
      name: 'News Ticker',
      type: 'TICKER',
      preview: '/templates/ticker.png',
      description: 'Scrolling news ticker at bottom of screen'
    },
    {
      id: '3',
      name: 'Scoreboard',
      type: 'SCOREBOARD',
      preview: '/templates/scoreboard.png',
      description: 'Sports scoreboard with team scores'
    },
    {
      id: '4',
      name: 'Alert Overlay',
      type: 'ALERT',
      preview: '/templates/alert.png',
      description: 'Full-screen alert or notification'
    },
    {
      id: '5',
      name: 'Corner Bug',
      type: 'OVERLAY',
      preview: '/templates/bug.png',
      description: 'Small corner logo or watermark'
    },
    {
      id: '6',
      name: 'Full Screen Template',
      type: 'TEMPLATE',
      preview: '/templates/fullscreen.png',
      description: 'Customizable full-screen template'
    }
  ]

  const getGraphicIcon = (type: string) => {
    switch (type) {
      case 'LOWER_THIRD': return <Type className="w-5 h-5" />
      case 'TICKER': return <Monitor className="w-5 h-5" />
      case 'SCOREBOARD': return <LayoutTemplate className="w-5 h-5" />
      case 'ALERT': return <ExternalLink className="w-5 h-5" />
      case 'OVERLAY': return <ImageIcon className="w-5 h-5" />
      case 'TEMPLATE': return <Palette className="w-5 h-5" />
      default: return <LayoutTemplate className="w-5 h-5" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Quick Actions</CardTitle>
          <CardDescription className="text-gray-400">
            Create new graphics or manage existing ones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Graphic
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create New Graphic</DialogTitle>
                  <DialogDescription>
                    Create a new graphic template for your streams.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateGraphic} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Graphic Name</Label>
                    <Input
                      id="name"
                      value={newGraphic.name}
                      onChange={(e) => setNewGraphic({ ...newGraphic, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Graphic Type</Label>
                    <Select value={newGraphic.type} onValueChange={(value) => setNewGraphic({ ...newGraphic, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOWER_THIRD">Lower Third</SelectItem>
                        <SelectItem value="TICKER">Ticker</SelectItem>
                        <SelectItem value="SCOREBOARD">Scoreboard</SelectItem>
                        <SelectItem value="ALERT">Alert</SelectItem>
                        <SelectItem value="OVERLAY">Overlay</SelectItem>
                        <SelectItem value="TEMPLATE">Template</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="text">Default Text</Label>
                    <Input
                      id="text"
                      value={newGraphic.text}
                      onChange={(e) => setNewGraphic({ ...newGraphic, text: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fontSize">Font Size</Label>
                      <Input
                        id="fontSize"
                        type="number"
                        value={newGraphic.fontSize}
                        onChange={(e) => setNewGraphic({ ...newGraphic, fontSize: parseInt(e.target.value) })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="color">Text Color</Label>
                      <Input
                        id="color"
                        type="color"
                        value={newGraphic.color}
                        onChange={(e) => setNewGraphic({ ...newGraphic, color: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="backgroundColor">Background Color</Label>
                    <Input
                      id="backgroundColor"
                      type="color"
                      value={newGraphic.backgroundColor}
                      onChange={(e) => setNewGraphic({ ...newGraphic, backgroundColor: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Create Graphic</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="my-graphics" className="space-y-6">
        <TabsList className="bg-gray-800 border-gray-700">
          <TabsTrigger value="my-graphics" className="text-white">
            <LayoutTemplate className="w-4 h-4 mr-2" />
            My Graphics
          </TabsTrigger>
          <TabsTrigger value="templates" className="text-white">
            <Palette className="w-4 h-4 mr-2" />
            Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-graphics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {graphics.map((graphic) => (
              <Card key={graphic.id} className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getGraphicIcon(graphic.type)}
                      <CardTitle className="text-white">{graphic.name}</CardTitle>
                    </div>
                    <Badge className={graphic.isActive ? 'bg-green-600' : 'bg-gray-600'}>
                      {graphic.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <CardDescription className="text-gray-400">
                    {graphic.type.replace('_', ' ')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gray-700 rounded-lg h-32 flex items-center justify-center">
                      <LayoutTemplate className="w-12 h-12 text-gray-400" />
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedGraphic(graphic)
                          setIsPreviewOpen(true)
                        }}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Settings className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-gray-400">OBS Browser Source URL:</Label>
                      <div className="flex space-x-2">
                        <Input 
                          value={getPreviewUrl(graphic.id)} 
                          readOnly 
                          className="text-xs bg-gray-700 border-gray-600"
                        />
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => copyToClipboard(getPreviewUrl(graphic.id))}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => openInNewWindow(getPreviewUrl(graphic.id))}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                      {copiedUrl === getPreviewUrl(graphic.id) && (
                        <p className="text-xs text-green-400">URL copied to clipboard!</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    {getGraphicIcon(template.type)}
                    <CardTitle className="text-white">{template.name}</CardTitle>
                  </div>
                  <CardDescription className="text-gray-400">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gray-700 rounded-lg h-32 flex items-center justify-center">
                      <LayoutTemplate className="w-12 h-12 text-gray-400" />
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </Button>
                      <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Use Template
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Preview: {selectedGraphic?.name}</DialogTitle>
            <DialogDescription>
              Preview how your graphic will look in OBS
            </DialogDescription>
          </DialogHeader>
          {selectedGraphic && (
            <div className="space-y-4">
              <div className="bg-black rounded-lg p-4">
                <div className="text-center text-white p-8" style={{ 
                  backgroundColor: JSON.parse(selectedGraphic.content).backgroundColor,
                  color: JSON.parse(selectedGraphic.content).color,
                  fontSize: `${JSON.parse(selectedGraphic.content).fontSize}px`
                }}>
                  {JSON.parse(selectedGraphic.content).text}
                </div>
              </div>
              <div className="flex space-x-2">
                <Button 
                  className="flex-1"
                  onClick={() => openInNewWindow(getPreviewUrl(selectedGraphic.id))}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open in New Window
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => copyToClipboard(getPreviewUrl(selectedGraphic.id))}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy URL
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}