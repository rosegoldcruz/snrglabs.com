/**
 * iOS Design System for AEON Studio
 * Following Apple Human Interface Guidelines
 * Semantic color tokens, typography, spacing, and motion
 */

// iOS System Colors - Semantic tokens that adapt to light/dark mode
export const iosColors = {
  // System colors (adapt to appearance)
  light: {
    // Backgrounds
    systemBackground: '#FFFFFF',
    secondarySystemBackground: '#F2F2F7',
    tertiarySystemBackground: '#FFFFFF',
    groupedBackground: '#F2F2F7',
    
    // Labels
    label: '#000000',
    secondaryLabel: 'rgba(60, 60, 67, 0.6)',
    tertiaryLabel: 'rgba(60, 60, 67, 0.3)',
    quaternaryLabel: 'rgba(60, 60, 67, 0.18)',
    
    // Fills
    systemFill: 'rgba(120, 120, 128, 0.2)',
    secondarySystemFill: 'rgba(120, 120, 128, 0.16)',
    tertiarySystemFill: 'rgba(118, 118, 128, 0.12)',
    quaternarySystemFill: 'rgba(116, 116, 128, 0.08)',
    
    // Separators
    separator: 'rgba(60, 60, 67, 0.29)',
    opaqueSeparator: '#C6C6C8',
    
    // Tab bar
    tabBarBackground: 'rgba(249, 249, 249, 0.94)',
    tabBarBorder: 'rgba(0, 0, 0, 0.3)',
  },
  dark: {
    // Backgrounds
    systemBackground: '#000000',
    secondarySystemBackground: '#1C1C1E',
    tertiarySystemBackground: '#2C2C2E',
    groupedBackground: '#000000',
    
    // Labels
    label: '#FFFFFF',
    secondaryLabel: 'rgba(235, 235, 245, 0.6)',
    tertiaryLabel: 'rgba(235, 235, 245, 0.3)',
    quaternaryLabel: 'rgba(235, 235, 245, 0.18)',
    
    // Fills
    systemFill: 'rgba(120, 120, 128, 0.36)',
    secondarySystemFill: 'rgba(120, 120, 128, 0.32)',
    tertiarySystemFill: 'rgba(118, 118, 128, 0.24)',
    quaternarySystemFill: 'rgba(118, 118, 128, 0.18)',
    
    // Separators
    separator: 'rgba(84, 84, 88, 0.6)',
    opaqueSeparator: '#38383A',
    
    // Tab bar
    tabBarBackground: 'rgba(30, 30, 30, 0.94)',
    tabBarBorder: 'rgba(255, 255, 255, 0.15)',
  },
  
  // Semantic accent colors (consistent across modes)
  accent: {
    primary: '#007AFF',      // iOS Blue - primary actions
    success: '#34C759',      // iOS Green - success states
    warning: '#FF9500',      // iOS Orange - warnings
    destructive: '#FF3B30',  // iOS Red - destructive actions
    purple: '#AF52DE',       // iOS Purple - creative/AI
    pink: '#FF2D55',         // iOS Pink - highlights
    teal: '#5AC8FA',         // iOS Teal - secondary accent
    indigo: '#5856D6',       // iOS Indigo - tertiary accent
    cyan: '#32ADE6',         // iOS Cyan - info states
    mint: '#00C7BE',         // iOS Mint - fresh accents
  },
  
  // AEON brand colors
  brand: {
    primary: '#00D9FF',      // AEON Cyan
    secondary: '#AF52DE',    // AEON Purple
    gradient: {
      start: '#00D9FF',
      mid: '#AF52DE',
      end: '#FF2D55',
    },
  },
} as const

// iOS Typography - San Francisco font system
export const iosTypography = {
  // Large Title - 34pt, Bold
  largeTitle: {
    fontSize: '34px',
    fontWeight: '700',
    lineHeight: '41px',
    letterSpacing: '0.37px',
  },
  // Title 1 - 28pt, Bold
  title1: {
    fontSize: '28px',
    fontWeight: '700',
    lineHeight: '34px',
    letterSpacing: '0.36px',
  },
  // Title 2 - 22pt, Bold
  title2: {
    fontSize: '22px',
    fontWeight: '700',
    lineHeight: '28px',
    letterSpacing: '0.35px',
  },
  // Title 3 - 20pt, Semibold
  title3: {
    fontSize: '20px',
    fontWeight: '600',
    lineHeight: '25px',
    letterSpacing: '0.38px',
  },
  // Headline - 17pt, Semibold
  headline: {
    fontSize: '17px',
    fontWeight: '600',
    lineHeight: '22px',
    letterSpacing: '-0.41px',
  },
  // Body - 17pt, Regular
  body: {
    fontSize: '17px',
    fontWeight: '400',
    lineHeight: '22px',
    letterSpacing: '-0.41px',
  },
  // Callout - 16pt, Regular
  callout: {
    fontSize: '16px',
    fontWeight: '400',
    lineHeight: '21px',
    letterSpacing: '-0.32px',
  },
  // Subheadline - 15pt, Regular
  subheadline: {
    fontSize: '15px',
    fontWeight: '400',
    lineHeight: '20px',
    letterSpacing: '-0.24px',
  },
  // Footnote - 13pt, Regular
  footnote: {
    fontSize: '13px',
    fontWeight: '400',
    lineHeight: '18px',
    letterSpacing: '-0.08px',
  },
  // Caption 1 - 12pt, Regular
  caption1: {
    fontSize: '12px',
    fontWeight: '400',
    lineHeight: '16px',
    letterSpacing: '0px',
  },
  // Caption 2 - 11pt, Regular
  caption2: {
    fontSize: '11px',
    fontWeight: '400',
    lineHeight: '13px',
    letterSpacing: '0.07px',
  },
} as const

// iOS Spacing - 8pt grid system with Apple-specific values
export const iosSpacing = {
  // Base unit: 4pt
  '0': '0px',
  '0.5': '2px',
  '1': '4px',
  '2': '8px',
  '3': '12px',
  '4': '16px',
  '5': '20px',
  '6': '24px',
  '8': '32px',
  '10': '40px',
  '12': '48px',
  '16': '64px',
  
  // iOS-specific spacing
  safeAreaTop: 'env(safe-area-inset-top)',
  safeAreaBottom: 'env(safe-area-inset-bottom)',
  safeAreaLeft: 'env(safe-area-inset-left)',
  safeAreaRight: 'env(safe-area-inset-right)',
  
  // Standard margins
  screenEdge: '16px',       // Standard horizontal margin
  cardPadding: '16px',      // Card internal padding
  listInset: '20px',        // List item leading inset
  
  // Touch targets (Apple HIG: minimum 44x44pt)
  touchTarget: '44px',
  touchTargetSmall: '36px', // Only for clustered controls
  
  // Tab bar
  tabBarHeight: '49px',
  tabBarHeightWithSafeArea: 'calc(49px + env(safe-area-inset-bottom))',
  
  // Navigation bar
  navBarHeight: '44px',
  navBarHeightLarge: '96px',
} as const

// iOS Motion - Native easing curves
export const iosMotion = {
  // Standard iOS easing (ease-in-out)
  easing: {
    standard: [0.42, 0, 0.58, 1],           // ease-in-out
    decelerate: [0, 0, 0.2, 1],             // ease-out
    accelerate: [0.4, 0, 1, 1],             // ease-in
    sharp: [0.4, 0, 0.6, 1],                // quick response
  },
  
  // Spring configurations (for natural motion)
  spring: {
    // Responsive - quick, snappy feedback
    responsive: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
      mass: 1,
    },
    // Gentle - smooth, relaxed motion
    gentle: {
      type: 'spring',
      stiffness: 200,
      damping: 25,
      mass: 1,
    },
    // Bouncy - playful, energetic
    bouncy: {
      type: 'spring',
      stiffness: 300,
      damping: 20,
      mass: 1,
    },
    // Stiff - precise, controlled
    stiff: {
      type: 'spring',
      stiffness: 500,
      damping: 35,
      mass: 1,
    },
  },
  
  // Duration presets (in seconds)
  duration: {
    instant: 0.1,
    fast: 0.2,
    normal: 0.3,
    slow: 0.5,
    pageTransition: 0.35,
  },
  
  // Page transition variants
  pageTransition: {
    initial: { opacity: 0, x: 20, scale: 0.98 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -20, scale: 0.98 },
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      mass: 1,
    },
  },
  
  // Modal/Sheet transitions
  modalTransition: {
    initial: { opacity: 0, y: '100%' },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: '100%' },
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  
  // Fade transition
  fadeTransition: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2, ease: [0.42, 0, 0.58, 1] },
  },
  
  // Scale on press (button feedback)
  pressScale: {
    scale: 0.97,
    transition: { duration: 0.1, ease: [0.42, 0, 0.58, 1] },
  },
} as const

// iOS Border Radius
export const iosBorderRadius = {
  none: '0px',
  sm: '6px',
  md: '10px',
  lg: '14px',
  xl: '20px',
  '2xl': '24px',
  '3xl': '32px',
  full: '9999px',
  
  // iOS-specific
  button: '10px',
  card: '14px',
  modal: '38px',
  searchBar: '10px',
  tabBarItem: '8px',
} as const

// iOS Shadow presets
export const iosShadows = {
  none: 'none',
  sm: '0px 1px 3px rgba(0, 0, 0, 0.12), 0px 1px 2px rgba(0, 0, 0, 0.08)',
  md: '0px 4px 6px rgba(0, 0, 0, 0.1), 0px 2px 4px rgba(0, 0, 0, 0.06)',
  lg: '0px 10px 15px rgba(0, 0, 0, 0.1), 0px 4px 6px rgba(0, 0, 0, 0.05)',
  xl: '0px 20px 25px rgba(0, 0, 0, 0.15), 0px 10px 10px rgba(0, 0, 0, 0.04)',
  
  // iOS-specific
  card: '0px 2px 10px rgba(0, 0, 0, 0.08)',
  cardHover: '0px 4px 20px rgba(0, 0, 0, 0.12)',
  tabBar: '0px -0.5px 0px rgba(0, 0, 0, 0.3)',
  modal: '0px -10px 60px rgba(0, 0, 0, 0.2)',
} as const

// Tab bar items configuration for AEON Studio
export const tabBarItems = [
  { id: 'studio', label: 'Studio', href: '/app/studio', icon: 'sparkles' },
  { id: 'image', label: 'Image', href: '/app/image', icon: 'photo' },
  { id: 'audio', label: 'Audio', href: '/app/audio', icon: 'waveform' },
  { id: 'code', label: 'Code', href: '/app/code', icon: 'code' },
  { id: 'marketing', label: 'Marketing', href: '/app/marketing', icon: 'megaphone' },
  { id: 'agents', label: 'Agents', href: '/app/agents', icon: 'cpu' },
  { id: 'account', label: 'Account', href: '/app/account', icon: 'person' },
] as const

export type TabBarItem = typeof tabBarItems[number]
export type TabId = TabBarItem['id']
