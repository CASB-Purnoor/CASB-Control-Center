'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth'
import { api } from '@/lib/api'
import { LiquidCanvas } from '@/components/liquid/LiquidCanvas'
import { MaterialCard } from '@/components/liquid/MaterialCard'
import { SheenButton } from '@/components/liquid/SheenButton'
import { GooeyIndicator } from '@/components/liquid/GooeyIndicator'
import { ArrowLeft, Shield, CheckCircle, Clock } from 'lucide-react'

export default function MfaPage() {
  const router = useRouter()
  const { user, setMfaVerified } = useAuthStore()
  const [step, setStep] = useState<'start' | 'verify' | 'success'>('start')
  const [otp, setOtp] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }

    // Start MFA process
    startMfa()
  }, [user, router])

  useEffect(() => {
    if (step === 'verify' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [step, timeLeft])

  const startMfa = async () => {
    if (!user) return
    
    try {
      await api.mfaStart(user.id)
      setStep('verify')
      toast.success('Code sent to your device')
    } catch (error) {
      toast.error('Failed to start MFA')
      console.error('MFA start error:', error)
    }
  }

  const verifyOtp = async () => {
    if (!user || otp.length !== 6) return

    setIsLoading(true)
    try {
      await api.mfaVerify({
        user_id: user.id,
        code: otp,
        roles: [user.role],
        dept: user.organization,
        device_trust: user.deviceTrust,
      })

      setMfaVerified(true)
      setStep('success')
      toast.success('MFA verified successfully')
      
      setTimeout(() => {
        router.push('/dashboard')
      }, 2000)
    } catch (error) {
      toast.error('Invalid verification code')
      setOtp('')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpChange = (value: string) => {
    if (value.length <= 6 && /^\d*$/.test(value)) {
      setOtp(value)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && otp.length === 6) {
      verifyOtp()
    }
  }

  if (!user) return null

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

          <AnimatePresence mode="wait">
            {step === 'start' && (
              <motion.div
                key="start"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <MaterialCard>
                  <div className="text-center">
                    <Shield className="w-16 h-16 mx-auto mb-6 text-blue-600" />
                    <h1 className="text-2xl font-bold mb-2">Multi-Factor Authentication</h1>
                    <p className="text-muted-foreground mb-8">
                      We're setting up MFA for your account
                    </p>
                    <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
                  </div>
                </MaterialCard>
              </motion.div>
            )}

            {step === 'verify' && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <MaterialCard>
                  <div className="text-center mb-8">
                    <Shield className="w-16 h-16 mx-auto mb-6 text-blue-600" />
                    <h1 className="text-2xl font-bold mb-2">Enter Verification Code</h1>
                    <p className="text-muted-foreground">
                      Enter the 6-digit code sent to your device
                    </p>
                  </div>

                  {/* OTP Input */}
                  <div className="space-y-6">
                    <div className="flex justify-center gap-2">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <motion.input
                          key={index}
                          type="text"
                          maxLength={1}
                          value={otp[index] || ''}
                          onChange={(e) => {
                            const newOtp = otp.split('')
                            newOtp[index] = e.target.value
                            handleOtpChange(newOtp.join(''))
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Backspace' && !otp[index] && index > 0) {
                              const newOtp = otp.split('')
                              newOtp[index - 1] = ''
                              handleOtpChange(newOtp.join(''))
                            }
                          }}
                          className="w-12 h-12 text-center text-xl font-bold border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                          whileFocus={{ scale: 1.05 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        />
                      ))}
                    </div>

                    {/* Gooey Indicator */}
                    <div className="flex justify-center">
                      <GooeyIndicator activeIndex={otp.length} totalItems={6} />
                    </div>

                    {/* Timer */}
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>Code expires in {timeLeft}s</span>
                    </div>

                    {/* Verify Button */}
                    <SheenButton
                      onClick={verifyOtp}
                      variant="primary"
                      size="lg"
                      className="w-full"
                      disabled={otp.length !== 6 || isLoading}
                    >
                      {isLoading ? 'Verifying...' : 'Verify Code'}
                    </SheenButton>

                    {/* Resend */}
                    <button
                      onClick={startMfa}
                      className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                      disabled={timeLeft > 0}
                    >
                      {timeLeft > 0 ? `Resend in ${timeLeft}s` : 'Resend Code'}
                    </button>
                  </div>
                </MaterialCard>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
              >
                <MaterialCard>
                  <div className="text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 200, 
                        damping: 15,
                        delay: 0.2 
                      }}
                    >
                      <CheckCircle className="w-16 h-16 mx-auto mb-6 text-green-600" />
                    </motion.div>
                    <h1 className="text-2xl font-bold mb-2">MFA Verified</h1>
                    <p className="text-muted-foreground mb-8">
                      Your account is now secured with multi-factor authentication
                    </p>
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span>Redirecting to dashboard...</span>
                    </div>
                  </div>
                </MaterialCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
