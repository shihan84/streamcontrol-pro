import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const adminId = sessionCookie.value

    // Verify admin role
    const admin = await db.user.findUnique({
      where: { id: adminId }
    })

    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Get total users
    const totalUsers = await db.user.count()

    // Get active subscriptions
    const activeSubscriptions = await db.subscription.count({
      where: { status: 'ACTIVE' }
    })

    // Calculate total revenue (simplified)
    const subscriptions = await db.subscription.findMany({
      where: { status: 'ACTIVE' }
    })

    const planPrices = {
      BASIC: 29,
      PRO: 79,
      ENTERPRISE: 199
    }

    const totalRevenue = subscriptions.reduce((total, sub) => {
      return total + (planPrices[sub.plan as keyof typeof planPrices] || 0)
    }, 0)

    // Get new users this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const newUsersThisMonth = await db.user.count({
      where: {
        createdAt: {
          gte: startOfMonth
        }
      }
    })

    const stats = {
      totalUsers,
      activeSubscriptions,
      totalRevenue,
      newUsersThisMonth
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Admin stats GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}