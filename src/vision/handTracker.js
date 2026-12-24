import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

let handLandmarkerPromise = null;

const LOCAL_WASM = '/wasm';
const CDN_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const LOCAL_HAND_MODEL = '/models/hand_landmarker.task';
const CDN_HAND_MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

async function resolveVision() {
  try {
    const res = await fetch(`${LOCAL_WASM}/vision_wasm_internal.js`, { method: 'HEAD' });
    if (res.ok) {
      return FilesetResolver.forVisionTasks(LOCAL_WASM);
    }
  } catch {
    // fallback to CDN wasm
  }
  return FilesetResolver.forVisionTasks(CDN_WASM);
}

async function resolveHandModelPath() {
  try {
    const res = await fetch(LOCAL_HAND_MODEL, { method: 'HEAD' });
    if (res.ok) return LOCAL_HAND_MODEL;
  } catch {
    // fallback to CDN model
  }
  return CDN_HAND_MODEL;
}

/**
 * Qayta ishlatiladigan Qo'l Kuzatuvchi (HandLandmarker).
 * Kuchsiz kompyuterlar uchun 1 ta qo'l va CPU delegate bilan ishlaydi.
 */
export async function getHandLandmarker() {
  if (!handLandmarkerPromise) {
    handLandmarkerPromise = (async () => {
      const vision = await resolveVision();
      const modelAssetPath = await resolveHandModelPath();
      return HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.55,
      });
    })().catch((err) => {
      handLandmarkerPromise = null;
      throw err;
    });
  }
  return handLandmarkerPromise;
}

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export function drawHandOverlay(canvas, landmarks, videoWidth, videoHeight) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
    canvas.width = videoWidth;
    canvas.height = videoHeight;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!landmarks || landmarks.length === 0) return;

  ctx.strokeStyle = '#2DD4BF';
  ctx.lineWidth = 2;
  HAND_CONNECTIONS.forEach(([i, j]) => {
    const a = landmarks[i];
    const b = landmarks[j];
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo((1 - a.x) * canvas.width, a.y * canvas.height);
    ctx.lineTo((1 - b.x) * canvas.width, b.y * canvas.height);
    ctx.stroke();
  });

  landmarks.forEach((pt, idx) => {
    const x = (1 - pt.x) * canvas.width;
    const y = pt.y * canvas.height;
    ctx.fillStyle = idx === 4 || idx === 8 ? '#22C55E' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x, y, idx === 4 || idx === 8 ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();
  });
}
