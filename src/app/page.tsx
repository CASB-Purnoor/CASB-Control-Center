'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/auth'
import { LiquidCanvas } from '@/components/liquid/LiquidCanvas'
import { MaterialCard } from '@/components/liquid/MaterialCard'
import { SheenButton } from '@/components/liquid/SheenButton'
import { Lock, Shield, Zap, Eye } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard')
    }
  }, [isAuthenticated, router])

  const features = [
    {
      icon: Lock,
      title: 'Identity & Access',
      description: 'Secure authentication with multi-factor verification and device trust assessment.'
    },
    {
      icon: Shield,
      title: 'Policy Enforcement',
      description: 'Real-time policy evaluation with risk-based adaptive controls and DLP scanning.'
    },
    {
      icon: Zap,
      title: 'Gateway Control',
      description: 'Comprehensive gateway management with granular action controls and audit trails.'
    },
    {
      icon: Eye,
      title: 'Visibility & Analytics',
      description: 'Complete visibility into cloud access patterns with behavioral analytics.'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900 relative overflow-hidden">
      <LiquidCanvas />
      
      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h1 
            className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            CASB Control Center
          </motion.h1>
          <motion.p 
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Enterprise-grade Cloud Access Security Broker with liquid material design
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <SheenButton 
              size="lg" 
              variant="primary"
              onClick={() => router.push('/login')}
              className="text-lg px-8 py-4"
            >
              Get Started
            </SheenButton>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 + index * 0.1 }}
            >
              <MaterialCard className="h-full text-center">
                <feature.icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </MaterialCard>
            </motion.div>
          ))}
        </div>

        {/* Status Bar */}
        <motion.div
          className="flex items-center justify-center gap-4 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span>Local • 127.0.0.1</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <span>CASB Control Center v1.0.0</span>
        </motion.div>
      </div>
    </div>
  )
}