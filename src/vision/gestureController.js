export const GESTURES = {
  NONE: 'NONE',
  NEUTRAL: 'NEUTRAL',
  OPEN_PALM: 'OPEN_PALM',
  TWO_FINGERS: 'TWO_FINGERS',
  PINCH: 'PINCH',
  FIST: 'FIST',
};

export const GESTURE_LABELS = {
  [GESTURES.NONE]: "Qo'l ko'rinmayapti",
  [GESTURES.NEUTRAL]: 'Neytral holat',
  [GESTURES.OPEN_PALM]: '5 barmoq (Kaft) — Kirish oynasi',
  [GESTURES.TWO_FINGERS]: '2 barmoq — Keyingi mahsulot',
  [GESTURES.PINCH]: "Pinch — Savatga qo'shish",
  [GESTURES.FIST]: 'Musht — Pauza',
};

function distance2D(a, b) {
  const dx = (a?.x ?? 0) - (b?.x ?? 0);
  const dy = (a?.y ?? 0) - (b?.y ?? 0);
  return Math.hypot(dx, dy);
}

/**
 * 21 ta MediaPipe HandLandmarker nuqtalaridan qo'l ishorasini aniqlaydi.
 */
export function classifyHandLandmarks(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) {
    return GESTURES.NONE;
  }

  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const handSize = Math.max(distance2D(wrist, middleMcp), 0.001);

  const isFingerExtended = (tipIdx, pipIdx, mcpIdx) => {
    const tipToWrist = distance2D(landmarks[tipIdx], wrist);
    const pipToWrist = distance2D(landmarks[pipIdx], wrist);
    const tipToMcp = distance2D(landmarks[tipIdx], landmarks[mcpIdx]);
    const pipToMcp = distance2D(landmarks[pipIdx], landmarks[mcpIdx]);
    return tipToWrist > pipToWrist * 1.1 && tipToMcp > pipToMcp;
  };

  const indexExtended = isFingerExtended(8, 6, 5);
  const middleExtended = isFingerExtended(12, 10, 9);
  const ringExtended = isFingerExtended(16, 14, 13);
  const pinkyExtended = isFingerExtended(20, 18, 17);

  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];

  const thumbExtended =
    distance2D(thumbTip, pinkyMcp) > distance2D(thumbMcp, pinkyMcp) * 1.18 &&
    distance2D(thumbTip, indexMcp) > distance2D(thumbIp, thumbMcp) * 1.15;

  const pinchDist = distance2D(thumbTip, landmarks[8]) / handSize;
  const indexTipBeyondPip = distance2D(landmarks[8], wrist) > distance2D(landmarks[6], wrist);
  const isPinching =
    pinchDist < 0.36 && (middleExtended || ringExtended || pinkyExtended || indexTipBeyondPip);

  if (isPinching) {
    return GESTURES.PINCH;
  }

  if (thumbExtended && indexExtended && middleExtended && ringExtended && pinkyExtended) {
    return GESTURES.OPEN_PALM;
  }

  if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
    return GESTURES.TWO_FINGERS;
  }

  if (!indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
    return GESTURES.FIST;
  }

  return GESTURES.NEUTRAL;
}

/**
 * 1 soniya barqarorlik + neytral holatga qaytish himoyasi bilan gesture controller.
 */
export class GestureStabilizer {
  constructor(holdDurationMs = 1000) {
    this.holdDurationMs = holdDurationMs;
    this.candidateGesture = null;
    this.candidateStartMs = null;
    this.needsNeutral = false;
  }

  reset() {
    this.candidateGesture = null;
    this.candidateStartMs = null;
    this.needsNeutral = false;
  }

  update(gesture, nowMs = Date.now()) {
    const actionable =
      gesture === GESTURES.OPEN_PALM ||
      gesture === GESTURES.TWO_FINGERS ||
      gesture === GESTURES.PINCH ||
      gesture === GESTURES.FIST;

    if (!actionable) {
      this.needsNeutral = false;
      this.candidateGesture = null;
      this.candidateStartMs = null;
      return {
        gesture,
        triggeredAction: null,
        progress: 0,
        needsNeutral: false,
      };
    }

    if (this.needsNeutral) {
      return {
        gesture,
        triggeredAction: null,
        progress: 1,
        needsNeutral: true,
      };
    }

    if (this.candidateGesture !== gesture) {
      this.candidateGesture = gesture;
      this.candidateStartMs = nowMs;
      return {
        gesture,
        triggeredAction: null,
        progress: 0,
        needsNeutral: false,
      };
    }

    const elapsed = Math.max(0, nowMs - this.candidateStartMs);
    const progress = Math.min(1, elapsed / this.holdDurationMs);

    if (elapsed >= this.holdDurationMs) {
      this.needsNeutral = true;
      return {
        gesture,
        triggeredAction: gesture,
        progress: 1,
        needsNeutral: true,
      };
    }

    return {
      gesture,
      triggeredAction: null,
      progress,
      needsNeutral: false,
    };
  }
}
