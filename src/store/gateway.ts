import { create } from 'zustand'

export type GatewayAction = 'read' | 'write' | 'download' | 'upload' | 'share'
export type PolicyDecision = 'Allowed' | 'Blocked' | 'Quarantined' | 'Challenge'

export interface GatewayRequest {
  action: GatewayAction
  service: string
  resource: string
  resourceType: string
  labels: Record<string, string>
  ip: string
  content?: string
}

export interface GatewayResponse {
  decision: PolicyDecision
  reason?: string
  riskScore: number
  timestamp: string
  request: GatewayRequest
}

export interface GatewayState {
  requests: GatewayResponse[]
  isLoading: boolean
  addRequest: (response: GatewayResponse) => void
  setLoading: (loading: boolean) => void
  clearHistory: () => void
}

export const useGatewayStore = create<GatewayState>((set) => ({
  requests: [],
  isLoading: false,
  addRequest: (response) => set((state) => ({
    requests: [response, ...state.requests].slice(0, 50) // Keep last 50
  })),
  setLoading: (loading) => set({ isLoading: loading }),
  clearHistory: () => set({ requests: [] }),
}))
