import { describe, it, expect, vi } from 'vitest'
import { api } from '@/lib/api'

// Mock fetch
global.fetch = vi.fn()

describe('API Mock Mode', () => {
  it('should handle login in mock mode', async () => {
    const mockResponse = {
      access_token: 'mock-jwt-token-123',
      token_type: 'Bearer'
    }

    ;(fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const result = await api.login({
      user_id: 'test-user',
      roles: ['employee'],
      dept: 'Engineering',
      device_trust: true
    })

    expect(result).toHaveProperty('access_token')
    expect(result).toHaveProperty('token_type')
  })

  it('should handle MFA start in mock mode', async () => {
    const result = await api.mfaStart('test-user')
    
    expect(result).toHaveProperty('challenge_id')
    expect(result).toHaveProperty('code_hint')
  })

  it('should handle MFA verify in mock mode', async () => {
    const result = await api.mfaVerify({
      user_id: 'test-user',
      code: '123456',
      roles: ['employee'],
      dept: 'Engineering',
      device_trust: true
    })

    expect(result).toHaveProperty('access_token')
    expect(result).toHaveProperty('token_type')
  })
})
