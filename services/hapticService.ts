
import { audioEngine } from './audioService';

/**
 * Phase 5: Haptic Feedback System (Enhanced)
 * Defines a vocabulary of vibrations to provide physical confirmation of digital actions.
 * Now includes weight-aware feedback for immersive item manipulation.
 */

type HapticPattern = number | number[];

// Base haptic vocabulary - all durations in milliseconds
export const HAPTIC_PATTERNS = {
  // Transient (Sharp) - Actions requiring immediate confirmation
  CLICK: 10,
  HOVER: 5,

  // Drag & Drop Interactions (Phase 5)
  DRAG_START: [15, 30, 15],   // Pick up: short double pulse
  DRAG_SNAP: 8,                // Grid snap: subtle tick
  DRAG_REJECT: [40, 80, 40, 80, 40], // Rejection: aggressive warning
  DRAG_CANCEL: [30, 50],       // Cancelled: abort feedback

  // Grip interactions
  GRIP: 25,
  RELEASE: 35,

  // Impact feedback (weight-scaled)
  IMPACT_LIGHT: 20,       // Light items (< 2kg)
  IMPACT_MEDIUM: 40,      // Medium items (2-10kg)
  IMPACT_HEAVY: [60, 30, 60], // Heavy items (> 10kg)

  // General Feedback
  ERROR: [30, 50, 30],
  SUCCESS: [40, 60],
  WARNING: [50, 100, 50],

  // Narrative/System
  BOOT: [50, 50, 50, 50, 200],
  HEARTBEAT_SLOW: [20, 1000, 20],
  HEARTBEAT_FAST: [20, 200, 20],

  // Combat (Phase 7)
  HIT_TAKEN: [80, 40, 80],
  HIT_DEALT: [60, 80],
};

// Weight thresholds for dynamic haptic scaling (in kg)
const WEIGHT_THRESHOLDS = {
  LIGHT: 2,    // < 2kg
  MEDIUM: 10,  // 2-10kg
  HEAVY: 25,   // > 10kg
};

class HapticEngine {
  private useAudioFallback: boolean = false;
  private enabled: boolean = true;
  private lastTriggerTime: number = 0;
  private minInterval: number = 30; // Minimum ms between triggers to prevent spam

  constructor() {
    // Phase 5.3: iOS Detection
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    // Check if hardware supports vibration
    if (typeof navigator !== 'undefined' && (!navigator.vibrate || isIOS)) {
      this.useAudioFallback = true;
    }
  }

  /**
   * Trigger a basic haptic pattern
   */
  public trigger(pattern: HapticPattern) {
    if (!this.enabled) return;

    // Debounce rapid triggers
    const now = Date.now();
    if (now - this.lastTriggerTime < this.minInterval) return;
    this.lastTriggerTime = now;

    if (this.useAudioFallback) {
      this.triggerAudioFallback(pattern);
      return;
    }

    try {
      navigator.vibrate(pattern);
    } catch (e) {
      // Silent fail
    }
  }

  /**
   * Phase 5: Trigger haptic feedback scaled by item weight
   * Heavier items feel more "substantial" when picked up or placed
   */
  public triggerWithWeight(basePattern: 'DRAG_START' | 'RELEASE' | 'IMPACT_LIGHT', weightKg: number) {
    if (!this.enabled) return;

    // Scale the pattern based on weight
    let scaledPattern: HapticPattern;

    if (weightKg < WEIGHT_THRESHOLDS.LIGHT) {
      // Light items: quick, subtle feedback
      scaledPattern = HAPTIC_PATTERNS.IMPACT_LIGHT;
    } else if (weightKg < WEIGHT_THRESHOLDS.MEDIUM) {
      // Medium items: moderate feedback
      scaledPattern = HAPTIC_PATTERNS.IMPACT_MEDIUM;
    } else {
      // Heavy items: strong, multi-pulse feedback
      scaledPattern = HAPTIC_PATTERNS.IMPACT_HEAVY;
    }

    this.trigger(scaledPattern);

    // For heavy items, also trigger audio impact
    if (weightKg >= WEIGHT_THRESHOLDS.MEDIUM) {
      audioEngine.playImpact(weightKg >= WEIGHT_THRESHOLDS.HEAVY);
    }
  }

  /**
   * Trigger drag start with weight awareness
   */
  public triggerDragStart(weightKg: number = 1) {
    if (!this.enabled) return;

    // Base drag start pattern
    this.trigger(HAPTIC_PATTERNS.DRAG_START);

    // Heavy items get additional "effort" feedback
    if (weightKg >= WEIGHT_THRESHOLDS.MEDIUM) {
      setTimeout(() => {
        this.trigger(HAPTIC_PATTERNS.GRIP);
      }, 50);
    }
  }

  /**
   * Trigger placement feedback with weight awareness
   */
  public triggerPlace(weightKg: number = 1, success: boolean = true) {
    if (!this.enabled) return;

    if (success) {
      this.triggerWithWeight('IMPACT_LIGHT', weightKg);
    } else {
      this.trigger(HAPTIC_PATTERNS.DRAG_REJECT);
    }
  }

  /**
   * Trigger grid snap feedback (subtle tick)
   */
  public triggerSnap() {
    this.trigger(HAPTIC_PATTERNS.DRAG_SNAP);
  }

  private triggerAudioFallback(pattern: HapticPattern) {
    // Map vibration patterns to audio tones
    // Use type-safe checks: check for arrays first, then numbers

    if (Array.isArray(pattern)) {
      // Array patterns - check by stringifying for identity
      const patternStr = JSON.stringify(pattern);
      if (patternStr === JSON.stringify(HAPTIC_PATTERNS.DRAG_REJECT) ||
        patternStr === JSON.stringify(HAPTIC_PATTERNS.ERROR)) {
        audioEngine.playHapticTone('ERROR');
      } else {
        // BOOT, IMPACT_HEAVY, etc.
        audioEngine.playHapticTone('HEAVY');
      }
    } else {
      // Number patterns
      if (pattern === HAPTIC_PATTERNS.CLICK || pattern === HAPTIC_PATTERNS.HOVER ||
        pattern === HAPTIC_PATTERNS.GRIP || pattern === HAPTIC_PATTERNS.DRAG_SNAP) {
        audioEngine.playHapticTone('SHARP');
      } else if (pattern === HAPTIC_PATTERNS.RELEASE ||
        pattern === HAPTIC_PATTERNS.IMPACT_MEDIUM ||
        pattern === HAPTIC_PATTERNS.IMPACT_LIGHT) {
        audioEngine.playHapticTone('HEAVY');
      } else {
        // Default for simple feedback
        audioEngine.playHapticTone('SHARP');
      }
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }
}

export const hapticEngine = new HapticEngine();
