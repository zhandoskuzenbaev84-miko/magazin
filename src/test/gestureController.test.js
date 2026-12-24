import { describe, it, expect } from 'vitest';
import {
  GESTURES,
  GestureStabilizer,
  classifyHandLandmarks,
} from '../vision/gestureController';

function makeHand({
  thumbOpen = false,
  indexOpen = false,
  middleOpen = false,
  ringOpen = false,
  pinkyOpen = false,
  pinch = false,
} = {}) {
  const pts = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  pts[0] = { x: 0.5, y: 0.85 }; // wrist
  pts[9] = { x: 0.5, y: 0.55 }; // middle MCP (handSize = 0.30)

  // Thumb
  pts[2] = { x: 0.42, y: 0.72 };
  pts[3] = { x: 0.38, y: 0.65 };
  pts[4] = thumbOpen ? { x: 0.24, y: 0.55 } : { x: 0.46, y: 0.68 };

  // Index
  pts[5] = { x: 0.43, y: 0.56 };
  pts[6] = { x: 0.43, y: 0.45 };
  pts[8] = indexOpen ? { x: 0.43, y: 0.26 } : { x: 0.44, y: 0.64 };

  // Middle
  pts[10] = { x: 0.5, y: 0.43 };
  pts[12] = middleOpen ? { x: 0.5, y: 0.23 } : { x: 0.5, y: 0.64 };

  // Ring
  pts[13] = { x: 0.57, y: 0.57 };
  pts[14] = { x: 0.57, y: 0.46 };
  pts[16] = ringOpen ? { x: 0.57, y: 0.27 } : { x: 0.57, y: 0.65 };

  // Pinky
  pts[17] = { x: 0.63, y: 0.6 };
  pts[18] = { x: 0.63, y: 0.5 };
  pts[20] = pinkyOpen ? { x: 0.63, y: 0.33 } : { x: 0.63, y: 0.67 };

  if (pinch) {
    pts[4] = { x: 0.44, y: 0.42 };
    pts[6] = { x: 0.43, y: 0.48 };
    pts[8] = { x: 0.45, y: 0.41 };
  }

  return pts;
}

describe('classifyHandLandmarks', () => {
  it('detects OPEN_PALM (5 barmoq)', () => {
    const hand = makeHand({
      thumbOpen: true,
      indexOpen: true,
      middleOpen: true,
      ringOpen: true,
      pinkyOpen: true,
    });
    expect(classifyHandLandmarks(hand)).toBe(GESTURES.OPEN_PALM);
  });

  it('detects TWO_FINGERS (2 barmoq)', () => {
    const hand = makeHand({
      indexOpen: true,
      middleOpen: true,
    });
    expect(classifyHandLandmarks(hand)).toBe(GESTURES.TWO_FINGERS);
  });

  it('detects PINCH (bosh va ko‘rsatkich yaqin)', () => {
    const hand = makeHand({
      pinch: true,
      middleOpen: true,
      ringOpen: true,
      pinkyOpen: true,
    });
    expect(classifyHandLandmarks(hand)).toBe(GESTURES.PINCH);
  });

  it('detects FIST (musht)', () => {
    const hand = makeHand({});
    expect(classifyHandLandmarks(hand)).toBe(GESTURES.FIST);
  });
});

describe('GestureStabilizer', () => {
  it('requires 1 second hold and fires only once until neutral reset', () => {
    const stabilizer = new GestureStabilizer(1000);

    expect(stabilizer.update(GESTURES.OPEN_PALM, 0).triggeredAction).toBeNull();
    expect(stabilizer.update(GESTURES.OPEN_PALM, 500).triggeredAction).toBeNull();
    expect(stabilizer.update(GESTURES.OPEN_PALM, 950).triggeredAction).toBeNull();

    // 1000ms da 1 marta ishlaydi
    const fired = stabilizer.update(GESTURES.OPEN_PALM, 1000);
    expect(fired.triggeredAction).toBe(GESTURES.OPEN_PALM);

    // Qo'l ushlab turilganda qayta ishlamaydi
    expect(stabilizer.update(GESTURES.OPEN_PALM, 1500).triggeredAction).toBeNull();
    expect(stabilizer.update(GESTURES.PINCH, 2600).triggeredAction).toBeNull();

    // Neytral holatga qaytgach, keyingi gesture ishlaydi
    expect(stabilizer.update(GESTURES.NEUTRAL, 2700).needsNeutral).toBe(false);
    expect(stabilizer.update(GESTURES.PINCH, 2800).triggeredAction).toBeNull();
    expect(stabilizer.update(GESTURES.PINCH, 3800).triggeredAction).toBe(GESTURES.PINCH);
  });
});
