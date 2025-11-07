'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth'
import { useGatewayStore, type GatewayRequest, type PolicyDecision } from '@/store/gateway'
import { api, evaluatePolicyDecision } from '@/lib/api'
import { validateIPv4 } from '@/lib/utils'
import { LiquidCanvas } from '@/components/liquid/LiquidCanvas'
import { MaterialCard } from '@/components/liquid/MaterialCard'
import { SheenButton } from '@/components/liquid/SheenButton'
import { 
  ArrowLeft, 
  Play, 
  Copy, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react'

const gatewaySchema = z.object({
  action: z.enum(['read', 'write', 'download', 'upload', 'share']),
  service: z.string().min(1, 'Service is required'),
  resource: z.string().min(1, 'Resource is required'),
  resourceType: z.string().min(1, 'Resource type is required'),
  labels: z.string().min(1, 'Labels JSON is required'),
  ip: z.string().min(1, 'IP address is required'),
  content: z.string().optional(),
})

type GatewayForm = z.infer<typeof gatewaySchema>

const decisionColors = {
  Allowed: 'text-green-600 bg-green-50 dark:bg-green-900/20',
  Blocked: 'text-red-600 bg-red-50 dark:bg-red-900/20',
  Quarantined: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20',
  Challenge: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
}

const decisionIcons = {
  Allowed: CheckCircle,
  Blocked: XCircle,
  Quarantined: AlertTriangle,
  Challenge: Clock,
}

export default function GatewayPage() {
  const router = useRouter()
  const { user, isAuthenticated, mfaVerified } = useAuthStore()
  const { requests, addRequest, isLoading, setLoading } = useGatewayStore()
  const [showToken, setShowToken] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
  } = useForm<GatewayForm>({
    resolver: zodResolver(gatewaySchema),
    defaultValues: {
      action: 'read',
      service: 'Drive',
      resource: 'doc-1',
      resourceType: 'document',
      labels: '{"sensitivity": "low"}',
      ip: '192.168.1.100',
      content: '',
    },
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, router])

  const onSubmit = async (data: GatewayForm) => {
    if (!user) return

    setLoading(true)
    try {
      // Validate IP
      if (!validateIPv4(data.ip)) {
        toast.error('Invalid IP address format')
        return
      }

      // Parse labels
      let labels: Record<string, string>
      try {
        labels = JSON.parse(data.labels)
      } catch {
        toast.error('Invalid JSON in labels field')
        return
      }

      const request: GatewayRequest = {
        action: data.action,
        service: data.service,
        resource: data.resource,
        resourceType: data.resourceType,
        labels,
        ip: data.ip,
        content: data.content,
      }

      // Evaluate policy decision
      const { decision, reason, riskScore } = evaluatePolicyDecision(
        request,
        user,
        mfaVerified
      )

      const response = {
        decision,
        reason,
        riskScore,
        timestamp: new Date().toISOString(),
        request,
      }

      addRequest(response)

      // Show appropriate toast
      if (decision === 'Allowed') {
        toast.success('Action allowed')
      } else if (decision === 'Blocked') {
        toast.error(`Action blocked: ${reason}`)
      } else if (decision === 'Quarantined') {
        toast.warning(`Action quarantined: ${reason}`)
      } else if (decision === 'Challenge') {
        toast.info(`MFA required: ${reason}`)
      }
    } catch (error) {
      toast.error('Failed to process request')
      console.error('Gateway error:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const formatLabels = () => {
    try {
      const labels = JSON.parse(getValues('labels'))
      setValue('labels', JSON.stringify(labels, null, 2))
    } catch {
      // Invalid JSON, don't format
    }
  }

  if (!isAuthenticated || !user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900 relative overflow-hidden">
      <LiquidCanvas />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <motion.button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                whileHover={{ x: -4 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </motion.button>
              <div>
                <h1 className="text-3xl font-bold">Gateway Control</h1>
                <p className="text-muted-foreground">Manage cloud access policies and actions</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Local • 127.0.0.1</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Request Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <MaterialCard>
                <h2 className="text-xl font-semibold mb-6">Access Request</h2>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Action */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Action</label>
                    <select
                      {...register('action')}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                    >
                      <option value="read">Read</option>
                      <option value="write">Write</option>
                      <option value="download">Download</option>
                      <option value="upload">Upload</option>
                      <option value="share">Share</option>
                    </select>
                    {errors.action && (
                      <p className="text-sm text-red-500 mt-1">{errors.action.message}</p>
                    )}
                  </div>

                  {/* Service */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Service</label>
                    <input
                      {...register('service')}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      placeholder="e.g., Drive, SharePoint, Box"
                    />
                    {errors.service && (
                      <p className="text-sm text-red-500 mt-1">{errors.service.message}</p>
                    )}
                  </div>

                  {/* Resource */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Resource ID</label>
                      <input
                        {...register('resource')}
                        className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        placeholder="doc-1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Type</label>
                      <input
                        {...register('resourceType')}
                        className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        placeholder="document"
                      />
                    </div>
                  </div>

                  {/* Labels */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium">Labels (JSON)</label>
                      <button
                        type="button"
                        onClick={formatLabels}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        Format
                      </button>
                    </div>
                    <textarea
                      {...register('labels')}
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent font-mono text-sm"
                      placeholder='{"sensitivity": "low", "department": "engineering"}'
                    />
                    {errors.labels && (
                      <p className="text-sm text-red-500 mt-1">{errors.labels.message}</p>
                    )}
                  </div>

                  {/* IP Address */}
                  <div>
                    <label className="block text-sm font-medium mb-2">IP Address</label>
                    <input
                      {...register('ip')}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      placeholder="192.168.1.100"
                    />
                    {errors.ip && (
                      <p className="text-sm text-red-500 mt-1">{errors.ip.message}</p>
                    )}
                  </div>

                  {/* Content */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Content (optional)</label>
                    <textarea
                      {...register('content')}
                      rows={3}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      placeholder="File content or description..."
                    />
                  </div>

                  {/* Submit Button */}
                  <SheenButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Execute Request
                      </>
                    )}
                  </SheenButton>
                </form>
              </MaterialCard>
            </motion.div>

            {/* Results */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <MaterialCard>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold">Request History</h2>
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(requests, null, 2))}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    Export
                  </button>
                </div>

                <div className="space-y-4 max-h-96 overflow-y-auto">
                  <AnimatePresence>
                    {requests.map((request, index) => {
                      const Icon = decisionIcons[request.decision]
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                          className="p-4 rounded-lg border border-border bg-muted/50"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <span className="font-medium">{request.request.action}</span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground">{request.request.service}</span>
                            </div>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${decisionColors[request.decision]}`}>
                              {request.decision}
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground mb-2">
                            {request.request.resource} • Risk: {request.riskScore}/10
                          </div>
                          {request.reason && (
                            <div className="text-sm text-muted-foreground">
                              {request.reason}
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground mt-2">
                            {new Date(request.timestamp).toLocaleString()}
                          </div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>
                  
                  {requests.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Play className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No requests yet</p>
                      <p className="text-sm">Execute a request to see results here</p>
                    </div>
                  )}
                </div>
              </MaterialCard>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
