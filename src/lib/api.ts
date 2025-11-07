import { User, PolicyDecision, GatewayRequest, GatewayResponse } from '@/store/gateway'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true' || !process.env.NEXT_PUBLIC_API_URL

export interface LoginRequest {
  user_id: string
  roles: string[]
  dept: string
  device_trust: boolean
}

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface MfaStartResponse {
  challenge_id: string
  code_hint: string
}

export interface MfaVerifyRequest {
  user_id: string
  code: string
  roles: string[]
  dept: string
  device_trust: boolean
}

export interface GatewayApiRequest {
  app: string
  rid: string
  rtype: string
  labels: Record<string, string>
  ip: string
  content?: string
}

export interface GatewayApiResponse {
  status: string
  decision: string
  risk: number
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Mock mode - return mock responses
  if (MOCK_MODE) {
    return mockApiRequest<T>(endpoint, options)
  }

  const url = `${API_BASE}${endpoint}`
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new ApiError(response.status, errorText)
    }

    return response.json()
  } catch (error) {
    // Fallback to mock mode if API is unavailable
    console.warn('API unavailable, falling back to mock mode:', error)
    return mockApiRequest<T>(endpoint, options)
  }
}

// Mock API responses for demonstration
function mockApiRequest<T>(endpoint: string, options: RequestInit): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (endpoint === '/auth/login') {
        resolve({
          access_token: 'mock-jwt-token-' + Date.now(),
          token_type: 'Bearer'
        } as T)
      } else if (endpoint === '/auth/mfa/start') {
        resolve({
          challenge_id: 'mock-challenge-' + Date.now(),
          code_hint: '123456'
        } as T)
      } else if (endpoint === '/auth/mfa/verify') {
        resolve({
          access_token: 'mock-jwt-token-mfa-' + Date.now(),
          token_type: 'Bearer'
        } as T)
      } else if (endpoint.startsWith('/gateway/')) {
        resolve({
          status: 'ok',
          decision: 'allow',
          risk: 2.5
        } as T)
      } else if (endpoint === '/admin/events') {
        resolve([] as T)
      } else if (endpoint === '/admin/policies') {
        resolve([] as T)
      } else {
        resolve({} as T)
      }
    }, 500) // Simulate network delay
  })
}

export const api = {
  // Authentication
  async login(data: LoginRequest): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async mfaStart(userId: string): Promise<MfaStartResponse> {
    return apiRequest<MfaStartResponse>('/auth/mfa/start', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    })
  },

  async mfaVerify(data: MfaVerifyRequest): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/auth/mfa/verify', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // Gateway
  async gatewayAction(
    action: string,
    request: GatewayApiRequest,
    token: string
  ): Promise<GatewayApiResponse> {
    return apiRequest<GatewayApiResponse>(`/gateway/${action}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(request),
    })
  },

  // Admin
  async getEvents(token: string, limit = 100) {
    return apiRequest(`/admin/events?limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  },

  async getPolicies(token: string) {
    return apiRequest('/admin/policies', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  },
}

// Mock policy decision logic (matches backend behavior)
export function evaluatePolicyDecision(
  request: GatewayRequest,
  user: User,
  mfaVerified: boolean
): { decision: PolicyDecision; reason?: string; riskScore: number } {
  let riskScore = 0
  let decision: PolicyDecision = 'Allowed'
  let reason: string | undefined

  // Risk factors
  if (!user.deviceTrust) riskScore += 2
  if (request.labels.sensitivity === 'high') riskScore += 1
  if (request.action === 'upload' || request.action === 'share') riskScore += 1
  if (request.content && request.content.includes('Card')) riskScore += 3

  // Policy decisions
  if (request.labels.sensitivity === 'high' && request.action === 'download' && riskScore >= 3) {
    decision = 'Challenge'
    reason = 'High sensitivity download requires MFA'
  } else if (request.content && request.content.includes('Card')) {
    decision = 'Blocked'
    reason = 'DLP: Credit card detected'
  } else if (!user.deviceTrust && (request.action === 'upload' || request.action === 'share')) {
    decision = 'Quarantined'
    reason = 'Untrusted device attempting upload/share'
  } else if (riskScore >= 5 && !mfaVerified) {
    decision = 'Challenge'
    reason = 'High risk action requires MFA'
  } else if (mfaVerified && decision === 'Challenge') {
    decision = 'Allowed'
    reason = 'MFA verified'
  }

  return { decision, reason, riskScore }
}
