'use client'

import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { usePointerLight } from '@/hooks/usePointerLight'
import { useDeviceTier } from '@/hooks/useDeviceTier'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

const LiquidMaterial = shaderMaterial(
  {
    uTime: 0,
    uMouse: new THREE.Vector2(0, 0),
    uResolution: new THREE.Vector2(1, 1),
  },
  // Vertex shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment shader
  `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec2 uResolution;
    varying vec2 vUv;
    
    // Noise function
    float noise(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }
    
    // Smooth noise
    float smoothNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      
      float a = noise(i);
      float b = noise(i + vec2(1.0, 0.0));
      float c = noise(i + vec2(0.0, 1.0));
      float d = noise(i + vec2(1.0, 1.0));
      
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    
    // Fractal noise
    float fractalNoise(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      float frequency = 1.0;
      
      for (int i = 0; i < 4; i++) {
        value += amplitude * smoothNoise(p * frequency);
        amplitude *= 0.5;
        frequency *= 2.0;
      }
      
      return value;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 mouse = uMouse / uResolution;
      
      // Create liquid blob shapes
      vec2 center1 = vec2(0.3, 0.3) + mouse * 0.1;
      vec2 center2 = vec2(0.7, 0.7) - mouse * 0.1;
      vec2 center3 = vec2(0.2, 0.8) + mouse * 0.05;
      
      float blob1 = 1.0 - distance(uv, center1) * 2.0;
      float blob2 = 1.0 - distance(uv, center2) * 2.0;
      float blob3 = 1.0 - distance(uv, center3) * 2.0;
      
      // Add noise for organic movement
      float noise1 = fractalNoise(uv * 3.0 + uTime * 0.1);
      float noise2 = fractalNoise(uv * 2.0 - uTime * 0.15);
      float noise3 = fractalNoise(uv * 4.0 + uTime * 0.08);
      
      blob1 += noise1 * 0.1;
      blob2 += noise2 * 0.1;
      blob3 += noise3 * 0.1;
      
      // Combine blobs
      float combined = max(blob1, max(blob2, blob3));
      combined = smoothstep(0.3, 0.7, combined);
      
      // Create gradient colors
      vec3 color1 = vec3(0.2, 0.4, 0.8); // Blue
      vec3 color2 = vec3(0.6, 0.2, 0.8); // Purple
      vec3 color3 = vec3(0.8, 0.4, 0.2); // Orange
      
      vec3 finalColor = mix(
        mix(color1, color2, blob1),
        color3,
        blob3
      );
      
      // Add mouse-based lighting
      float light = 1.0 - distance(uv, mouse) * 0.5;
      finalColor += light * 0.2;
      
      gl_FragColor = vec4(finalColor, combined * 0.1);
    }
  `
)

function LiquidPlane() {
  const materialRef = useRef<any>()
  const { size } = useThree()
  const { pointerPosition, isVisible } = usePointerLight()

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uTime = state.clock.elapsedTime
      materialRef.current.uMouse.set(
        pointerPosition.x,
        size.height - pointerPosition.y
      )
      materialRef.current.uResolution.set(size.width, size.height)
    }
  })

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <primitive object={new LiquidMaterial()} ref={materialRef} transparent />
    </mesh>
  )
}

function LiquidFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="goo" />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
        <g filter="url(#goo)">
          <circle cx="30" cy="30" r="8" fill="rgba(59, 130, 246, 0.3)">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 10,5; 0,0"
              dur="8s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="70" cy="70" r="6" fill="rgba(147, 51, 234, 0.3)">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; -8,3; 0,0"
              dur="6s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="20" cy="80" r="7" fill="rgba(251, 146, 60, 0.3)">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 5,-10; 0,0"
              dur="10s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      </svg>
    </div>
  )
}

export function LiquidCanvas() {
  const deviceTier = useDeviceTier()
  const prefersReducedMotion = usePrefersReducedMotion()

  // Disable liquid effects on low-end devices or when motion is reduced
  if (deviceTier === 'low' || prefersReducedMotion) {
    return <LiquidFallback />
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1], fov: 75 }}
        style={{ background: 'transparent' }}
        dpr={[1, 2]}
        performance={{ min: 0.5 }}
      >
        <Suspense fallback={null}>
          <LiquidPlane />
        </Suspense>
      </Canvas>
    </div>
  )
}
