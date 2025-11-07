'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth'
import { api } from '@/lib/api'
import { LiquidCanvas } from '@/components/liquid/LiquidCanvas'
import { MaterialCard } from '@/components/liquid/MaterialCard'
import { SheenButton } from '@/components/liquid/SheenButton'
import { ArrowLeft, User, Building, Shield, Copy } from 'lucide-react'

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  role: z.string().min(1, 'Role is required'),
  organization: z.string().min(1, 'Organization is required'),
  deviceTrust: z.boolean().default(true),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuthStore()
  const [token, setToken] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: 'alice',
      role: 'employee',
      organization: 'Engineering',
      deviceTrust: true,
    },
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    try {
      const response = await api.login({
        user_id: data.username,
        roles: [data.role],
        dept: data.organization,
        device_trust: data.deviceTrust,
      })

      setToken(response.access_token)
      
      login(
        {
          id: data.username,
          username: data.username,
          role: data.role,
          organization: data.organization,
          deviceTrust: data.deviceTrust,
        },
        response.access_token
      )

      toast.success('Login successful')
      router.push('/dashboard')
    } catch (error) {
      toast.error('Login failed')
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const copyToken = async () => {
    if (token) {
      await navigator.clipboard.writeText(token)
      toast.success('Token copied to clipboard')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900 relative overflow-hidden">
      <LiquidCanvas />
      
      <div className="relative z-10 container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          {/* Back Button */}
          <motion.button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
            whileHover={{ x: -4 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </motion.button>

          {/* Login Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <MaterialCard>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
                <p className="text-muted-foreground">Sign in to CASB Control Center</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Username */}
                <div>
                  <label className="block text-sm font-medium mb-2">Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      {...register('username')}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      placeholder="Enter username"
                    />
                  </div>
                  {errors.username && (
                    <p className="text-sm text-red-500 mt-1">{errors.username.message}</p>
                  )}
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium mb-2">Role</label>
                  <select
                    {...register('role')}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                    <option value="intern">Intern</option>
                  </select>
                  {errors.role && (
                    <p className="text-sm text-red-500 mt-1">{errors.role.message}</p>
                  )}
                </div>

                {/* Organization */}
                <div>
                  <label className="block text-sm font-medium mb-2">Organization</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      {...register('organization')}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      placeholder="Enter organization"
                    />
                  </div>
                  {errors.organization && (
                    <p className="text-sm text-red-500 mt-1">{errors.organization.message}</p>
                  )}
                </div>

                {/* Device Trust */}
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('deviceTrust')}
                      className="w-4 h-4 rounded border-border focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-sm">Trusted Device</span>
                  </label>
                </div>

                {/* Submit Button */}
                <SheenButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </SheenButton>
              </form>

              {/* Token Preview */}
              {token && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 pt-6 border-t border-border"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium">Access Token</span>
                    <button
                      onClick={copyToken}
                      className="p-1 hover:bg-muted rounded"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="p-3 bg-muted rounded-lg font-mono text-xs break-all">
                    {token.slice(0, 20)}...{token.slice(-20)}
                  </div>
                </motion.div>
              )}
            </MaterialCard>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
