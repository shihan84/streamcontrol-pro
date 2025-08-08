'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  Users, 
  Settings, 
  BarChart3, 
  Plus, 
  Edit, 
  Trash2, 
  Shield,
  Star,
  LogOut,
  Search,
  Filter,
  Activity,
  CreditCard,
  UserCheck,
  AlertTriangle
} from 'lucide-react'

interface User {
  id: string
  email: string
  name?: string
  role: string
  createdAt: string
  subscription?: {
    id: string
    plan: string
    status: string
    startDate: string
    endDate?: string
  }
}

interface Subscription {
  id: string
  plan: string
  status: string
  startDate: string
  endDate?: string
  user: {
    id: string
    email: string
    name?: string
  }
}

interface Stats {
  totalUsers: number
  activeSubscriptions: number
  totalRevenue: number
  newUsersThisMonth: number
}

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null)
  const [users, setUsers] = useState<User[]>([])
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, activeSubscriptions: 0, totalRevenue: 0, newUsersThisMonth: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditSubscriptionOpen, setIsEditSubscriptionOpen] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)
  const [editForm, setEditForm] = useState({ plan: 'BASIC', status: 'ACTIVE', endDate: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')

  useEffect(() => {
    fetchAdminData()
    fetchUsers()
    fetchSubscriptions()
    fetchStats()
  }, [])

  const fetchAdminData = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      })
      if (response.ok) {
        const userData = await response.json()
        if (userData.user.role !== 'ADMIN') {
          window.location.href = '/dashboard'
          return
        }
        setUser(userData.user)
      } else {
        console.error('Failed to fetch admin data:', response.status)
        // Only redirect on 401, not on other errors
        if (response.status === 401) {
          window.location.href = '/'
        } else {
          setError('Authentication error. Please try again.')
        }
      }
    } catch (error) {
      console.error('Error fetching admin data:', error)
      setError('Network error. Please check your connection.')
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(data.subscriptions)
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditSubscription = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setEditForm({
      plan: subscription.plan,
      status: subscription.status,
      endDate: subscription.endDate ? new Date(subscription.endDate).toISOString().split('T')[0] : ''
    })
    setIsEditSubscriptionOpen(true)
  }

  const handleUpdateSubscription = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSubscription) return

    try {
      const response = await fetch(`/api/admin/subscriptions/${selectedSubscription.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editForm)
      })
      
      if (response.ok) {
        setIsEditSubscriptionOpen(false)
        fetchSubscriptions()
        fetchUsers()
        fetchStats()
      } else {
        setError('Failed to update subscription')
      }
    } catch (error) {
      setError('Failed to update subscription')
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
      case 'EXPIRED': return 'bg-red-600'
      case 'CANCELLED': return 'bg-gray-600'
      case 'SUSPENDED': return 'bg-yellow-600'
      default: return 'bg-gray-600'
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = filterStatus === 'ALL' || 
                         (user.subscription && user.subscription.status === filterStatus) ||
                         (!user.subscription && filterStatus === 'NONE')
    return matchesSearch && matchesStatus
  })

  const filteredSubscriptions = subscriptions.filter(subscription => {
    const matchesSearch = subscription.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (subscription.user.name && subscription.user.name.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = filterStatus === 'ALL' || subscription.status === filterStatus
    return matchesSearch && matchesStatus
  })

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
              <Shield className="w-8 h-8 text-purple-400" />
              <span className="text-2xl font-bold text-white">Admin Panel</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-white">{user?.name || user?.email}</span>
              <Badge className="bg-purple-600 text-white">ADMIN</Badge>
              <Button variant="outline" size="sm" onClick={() => window.location.href = '/dashboard'}>
                <LogOut className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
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

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Total Users
              </CardTitle>
              <Users className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
              <p className="text-xs text-gray-400">
                +{stats.newUsersThisMonth} this month
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Active Subscriptions
              </CardTitle>
              <CreditCard className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.activeSubscriptions}</div>
              <p className="text-xs text-gray-400">
                {((stats.activeSubscriptions / stats.totalUsers) * 100).toFixed(1)}% conversion
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Monthly Revenue
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">${stats.totalRevenue}</div>
              <p className="text-xs text-gray-400">
                Recurring revenue
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                System Health
              </CardTitle>
              <Activity className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">98%</div>
              <p className="text-xs text-gray-400">
                All systems operational
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="users" className="text-white">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="text-white">
              <CreditCard className="w-4 h-4 mr-2" />
              Subscriptions
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">User Management</h2>
              <div className="flex space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                    <SelectItem value="NONE">No Subscription</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">All Users</CardTitle>
                <CardDescription className="text-gray-400">
                  Manage user accounts and view their subscription status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-gray-400">User</TableHead>
                      <TableHead className="text-gray-400">Role</TableHead>
                      <TableHead className="text-gray-400">Subscription</TableHead>
                      <TableHead className="text-gray-400">Status</TableHead>
                      <TableHead className="text-gray-400">Joined</TableHead>
                      <TableHead className="text-gray-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium text-white">{user.name || 'N/A'}</div>
                            <div className="text-sm text-gray-400">{user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${user.role === 'ADMIN' ? 'bg-purple-600' : 'bg-gray-600'} text-white`}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.subscription ? (
                            <Badge className={`${getPlanColor(user.subscription.plan)} text-white`}>
                              {user.subscription.plan}
                            </Badge>
                          ) : (
                            <Badge className="bg-gray-600 text-white">None</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {user.subscription ? (
                            <Badge className={`${getStatusColor(user.subscription.status)} text-white`}>
                              {user.subscription.status}
                            </Badge>
                          ) : (
                            <Badge className="bg-gray-600 text-white">None</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-400">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {user.subscription && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditSubscription(user.subscription!)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            )}
                            <Button size="sm" variant="outline">
                              <Settings className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Subscription Management</h2>
              <div className="flex space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search subscriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    <SelectItem value="SUSPENDED">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">All Subscriptions</CardTitle>
                <CardDescription className="text-gray-400">
                  Manage user subscriptions and billing information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-gray-400">User</TableHead>
                      <TableHead className="text-gray-400">Plan</TableHead>
                      <TableHead className="text-gray-400">Status</TableHead>
                      <TableHead className="text-gray-400">Start Date</TableHead>
                      <TableHead className="text-gray-400">End Date</TableHead>
                      <TableHead className="text-gray-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubscriptions.map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium text-white">{subscription.user.name || 'N/A'}</div>
                            <div className="text-sm text-gray-400">{subscription.user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getPlanColor(subscription.plan)} text-white`}>
                            {subscription.plan}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(subscription.status)} text-white`}>
                            {subscription.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-400">
                          {new Date(subscription.startDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-gray-400">
                          {subscription.endDate ? new Date(subscription.endDate).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditSubscription(subscription)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Settings className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Subscription Distribution</CardTitle>
                  <CardDescription className="text-gray-400">
                    Breakdown of subscription plans
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {['BASIC', 'PRO', 'ENTERPRISE'].map((plan) => {
                      const count = subscriptions.filter(s => s.plan === plan).length
                      const percentage = subscriptions.length > 0 ? (count / subscriptions.length) * 100 : 0
                      return (
                        <div key={plan} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge className={`${getPlanColor(plan)} text-white`}>
                              {plan}
                            </Badge>
                            <span className="text-white">{count} users</span>
                          </div>
                          <span className="text-gray-400">{percentage.toFixed(1)}%</span>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Revenue Overview</CardTitle>
                  <CardDescription className="text-gray-400">
                    Monthly recurring revenue by plan
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { plan: 'BASIC', price: 29 },
                      { plan: 'PRO', price: 79 },
                      { plan: 'ENTERPRISE', price: 199 }
                    ].map(({ plan, price }) => {
                      const count = subscriptions.filter(s => s.plan === plan && s.status === 'ACTIVE').length
                      const revenue = count * price
                      return (
                        <div key={plan} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge className={`${getPlanColor(plan)} text-white`}>
                              {plan}
                            </Badge>
                            <span className="text-white">{count} active</span>
                          </div>
                          <span className="text-white font-medium">${revenue}/mo</span>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Subscription Dialog */}
      <Dialog open={isEditSubscriptionOpen} onOpenChange={setIsEditSubscriptionOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Subscription</DialogTitle>
            <DialogDescription>
              Update subscription details for {selectedSubscription?.user.email}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateSubscription} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="plan">Subscription Plan</Label>
              <Select value={editForm.plan} onValueChange={(value) => setEditForm({ ...editForm, plan: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BASIC">Basic ($29/month)</SelectItem>
                  <SelectItem value="PRO">Pro ($79/month)</SelectItem>
                  <SelectItem value="ENTERPRISE">Enterprise ($199/month)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={editForm.status} onValueChange={(value) => setEditForm({ ...editForm, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date (Optional)</Label>
              <Input
                id="endDate"
                type="date"
                value={editForm.endDate}
                onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full">Update Subscription</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}