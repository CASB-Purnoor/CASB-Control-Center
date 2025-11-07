# CASB Control Center

Enterprise-grade Cloud Access Security Broker with liquid material design interface.

## Features

- **Liquid Material Design**: Translucent glass surfaces with dynamic lighting and fluid micro-interactions
- **Authentication Flow**: Login → MFA → Gateway with JWT-based security
- **Policy Engine**: Real-time policy evaluation with risk-based adaptive controls
- **DLP Scanning**: Data Loss Prevention with pattern detection
- **Interactive Gateway**: Comprehensive access control with policy editor
- **Responsive Design**: Optimized for all device tiers with graceful fallbacks

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS with custom liquid material system
- **Components**: Radix UI + Lucide React icons
- **Animations**: Framer Motion with physics-based interactions
- **3D Graphics**: Three.js with WebGL shaders (fallback to SVG)
- **State**: Zustand with persistence
- **Forms**: React Hook Form + Zod validation
- **Testing**: Vitest + React Testing Library

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- CASB Backend API running on http://127.0.0.1:8000

### Installation

```bash
# Clone and install dependencies
cd casb-control-center
npm install

# Start development server
npm run dev
```

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
LIQUID_ENABLED=true
```

## Usage

### 1. Authentication
- Navigate to `/login`
- Enter credentials (default: alice, employee, Engineering)
- Device trust toggle affects risk scoring

### 2. Multi-Factor Authentication
- Automatic MFA challenge for high-risk actions
- Use code "123456" for verification
- MFA status persists in session

### 3. Gateway Control
- Access via `/gateway` or dashboard
- Configure action, service, resource, labels
- Real-time policy evaluation
- View decision history with risk scores

### 4. Policy Examples

**High Sensitivity Download (requires MFA):**
```json
{
  "action": "download",
  "labels": {"sensitivity": "high"},
  "risk": ">= 3"
}
```

**DLP Block (credit card detection):**
```json
{
  "content": "Card 4111111111111111",
  "decision": "Blocked"
}
```

**Device Trust Quarantine:**
```json
{
  "deviceTrust": false,
  "action": "upload",
  "decision": "Quarantined"
}
```

## Liquid Material System

### Glass Surfaces
- Backdrop blur with dual-layer borders
- Noise texture overlay for depth
- Dynamic lighting that tracks pointer

### Performance Optimization
- Automatic fallback for low-end devices
- Respects `prefers-reduced-motion`
- Lazy-loaded Three.js scenes
- Throttled pointer tracking

### Accessibility
- AA+ contrast ratios
- Visible focus indicators
- Screen reader support
- Keyboard navigation

## API Integration

The frontend integrates with the CASB backend API:

- `POST /auth/login` - User authentication
- `POST /auth/mfa/start` - MFA challenge initiation  
- `POST /auth/mfa/verify` - MFA code verification
- `POST /gateway/{action}` - Policy evaluation
- `GET /admin/events` - Audit log retrieval
- `GET /admin/policies` - Policy management

## Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests in watch mode
npm test -- --watch
```

## Building for Production

```bash
# Build application
npm run build

# Start production server
npm start
```

## Performance

- **Lighthouse Score**: ≥90 (with reduced motion), ≥80 (with liquid effects)
- **Core Web Vitals**: Optimized for LCP, FID, CLS
- **Bundle Size**: Tree-shaken with dynamic imports
- **Runtime**: 60fps liquid animations, 30fps background effects

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

Proprietary - CASB Control Center v1.0.0

## Support

For technical support, contact: support@casbcontrol.io