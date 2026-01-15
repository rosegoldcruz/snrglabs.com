/**
 * Haptic Feedback Utilities for iOS-native experience
 * Uses the Web Vibration API with iOS-like patterns
 */

export type HapticStyle = 'light' | 'medium' | 'heavy' | 'soft' | 'rigid' | 'success' | 'warning' | 'error' | 'selection'

// Haptic patterns (duration in ms)
const hapticPatterns: Record<HapticStyle, number | number[]> = {
  light: 10,
  medium: 20,
  heavy: 30,
  soft: 5,
  rigid: 15,
  success: [10, 50, 10, 50, 20],
  warning: [20, 100, 20],
  error: [30, 100, 30, 100, 30],
  selection: 8,
}

/**
 * Trigger haptic feedback
 * Falls back gracefully on unsupported devices
 */
export function triggerHaptic(style: HapticStyle = 'light'): void {
  if (typeof window === 'undefined') return
  
  // Check for vibration support
  if (!('vibrate' in navigator)) return
  
  try {
    const pattern = hapticPatterns[style]
    navigator.vibrate(pattern)
  } catch {
    // Silently fail - haptics are enhancement, not critical
  }
}

/**
 * Haptic feedback for button press
 */
export function hapticPress(): void {
  triggerHaptic('light')
}

/**
 * Haptic feedback for selection change
 */
export function hapticSelection(): void {
  triggerHaptic('selection')
}

/**
 * Haptic feedback for success actions
 */
export function hapticSuccess(): void {
  triggerHaptic('success')
}

/**
 * Haptic feedback for warning/attention
 */
export function hapticWarning(): void {
  triggerHaptic('warning')
}

/**
 * Haptic feedback for errors
 */
export function hapticError(): void {
  triggerHaptic('error')
}

/**
 * Haptic feedback for impact (heavy)
 */
export function hapticImpact(): void {
  triggerHaptic('heavy')
}

/**
 * Custom hook-style haptic with iOS Native Haptic Engine integration
 * Uses AudioContext for more sophisticated haptic-like feedback on iOS Safari
 */
export function createAdvancedHaptic(): {
  light: () => void
  medium: () => void
  heavy: () => void
  success: () => void
  error: () => void
} {
  let audioContext: AudioContext | null = null
  
  const initAudioContext = () => {
    if (!audioContext && typeof window !== 'undefined') {
      audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    }
    return audioContext
  }
  
  const playTone = (frequency: number, duration: number, type: OscillatorType = 'sine') => {
    const ctx = initAudioContext()
    if (!ctx) return
    
    try {
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)
      
      oscillator.frequency.value = frequency
      oscillator.type = type
      
      gainNode.gain.setValueAtTime(0.01, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000)
      
      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + duration / 1000)
    } catch {
      // Silently fail
    }
  }
  
  return {
    light: () => {
      triggerHaptic('light')
      playTone(200, 10)
    },
    medium: () => {
      triggerHaptic('medium')
      playTone(150, 20)
    },
    heavy: () => {
      triggerHaptic('heavy')
      playTone(100, 30)
    },
    success: () => {
      triggerHaptic('success')
      playTone(400, 50)
    },
    error: () => {
      triggerHaptic('error')
      playTone(100, 100)
    },
  }
}
