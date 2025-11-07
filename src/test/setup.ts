import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
  usePathname: () => '/',
}))

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: 'div',
    button: 'button',
    span: 'span',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    p: 'p',
    input: 'input',
    textarea: 'textarea',
    select: 'select',
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}))

// Mock Three.js to avoid WebGL issues in tests
jest.mock('three', () => ({
  Vector2: jest.fn(),
  Vector3: jest.fn(),
  Color: jest.fn(),
  Scene: jest.fn(),
  PerspectiveCamera: jest.fn(),
  WebGLRenderer: jest.fn(),
  PlaneGeometry: jest.fn(),
  ShaderMaterial: jest.fn(),
  Mesh: jest.fn(),
}))

// Mock @react-three/fiber
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => children,
  useFrame: jest.fn(),
  useThree: jest.fn(() => ({
    size: { width: 800, height: 600 },
    clock: { elapsedTime: 0 },
  })),
}))

// Mock @react-three/drei
jest.mock('@react-three/drei', () => ({
  shaderMaterial: jest.fn(),
}))
