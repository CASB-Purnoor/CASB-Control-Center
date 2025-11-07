'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/auth'
import { LiquidCanvas } from '@/components/liquid/LiquidCanvas'
import { MaterialCard } from '@/components/liquid/MaterialCard'
import { SheenButton } from '@/components/liquid/SheenButton'
import { 
  Shield, 
  Lock, 
  Zap, 
  Eye, 
  LogOut, 
  Settings,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Clock
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated, mfaVerified, logout } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated || !user) return null

  const stats = [
    {
      title: 'Login Status',
      value: 'Authenticated',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'MFA Status',
      value: mfaVerified ? 'Verified' : 'Pending',
      icon: mfaVerified ? CheckCircle : Clock,
      color: mfaVerified ? 'text-green-600' : 'text-yellow-600',
      bgColor: mfaVerified ? 'bg-green-50 dark:bg-green-900/20' : 'bg-yellow-50 dark:bg-yellow-900/20'
    },
    {
      title: 'Device Trust',
      value: user.deviceTrust ? 'Trusted' : 'Untrusted',
      icon: user.deviceTrust ? Shield : AlertTriangle,
      color: user.deviceTrust ? 'text-green-600' : 'text-red-600',
      bgColor: user.deviceTrust ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
    },
    {
      title: 'Access Level',
      value: user.role,
      icon: Lock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    }
  ]

  const quickActions = [
    {
      title: 'Gateway Control',
      description: 'Manage cloud access policies and actions',
      icon: Zap,
      href: '/gateway',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Security Policies',
      description: 'Configure access rules and DLP settings',
      icon: Shield,
      href: '/policies',
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Audit Logs',
      description: 'View access logs and security events',
      icon: Eye,
      href: '/audit',
      color: 'from-green-500 to-emerald-500'
    },
    {
      title: 'Settings',
      description: 'Account and system configuration',
      icon: Settings,
      href: '/settings',
      color: 'from-orange-500 to-red-500'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900 relative overflow-hidden">
      <LiquidCanvas />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user.username}</h1>
            <p className="text-muted-foreground">
              {user.organization} • {user.role}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Local • 127.0.0.1</span>
            </div>
            <SheenButton
              variant="ghost"
              onClick={() => {
                logout()
                router.push('/')
              }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </SheenButton>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <MaterialCard className="h-full">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="font-semibold">{stat.value}</p>
                  </div>
                </div>
              </MaterialCard>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
            >
              <MaterialCard 
                className="h-full cursor-pointer group"
                onClick={() => router.push(action.href)}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-r ${action.color} flex items-center justify-center`}>
                    <action.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{action.description}</p>
                  <div className="flex items-center justify-center text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    <span>Open</span>
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </MaterialCard>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <motion.div
          className="text-center mt-16 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          CASB Control Center v1.0.0 • support@casbcontrol.io
        </motion.div>
      </div>
    </div>
  )
}
