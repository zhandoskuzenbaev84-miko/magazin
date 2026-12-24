import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

let faceDetectorPromise = null;

const LOCAL_WASM = '/wasm';
const CDN_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const LOCAL_FACE_MODEL = '/models/blaze_face_short_range.tflite';
const CDN_FACE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';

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

async function resolveFaceModelPath() {
  try {
    const res = await fetch(LOCAL_FACE_MODEL, { method: 'HEAD' });
    if (res.ok) return LOCAL_FACE_MODEL;
  } catch {
    // fallback to CDN model
  }
  return CDN_FACE_MODEL;
}

/**
 * Qayta ishlatiladigan Yuz Detektori (FaceDetector).
 * Faqat yuz mavjud/mavjud emas holatini tekshiradi; rasm, vektor yoki biometrik ma'lumot saqlamaydi.
 */
export async function getFaceDetector() {
  if (!faceDetectorPromise) {
    faceDetectorPromise = (async () => {
      const vision = await resolveVision();
      const modelAssetPath = await resolveFaceModelPath();
      return FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.55,
      });
    })().catch((err) => {
      faceDetectorPromise = null;
      throw err;
    });
  }
  return faceDetectorPromise;
}

export function drawFaceOverlay(canvas, detections, videoWidth, videoHeight) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
    canvas.width = videoWidth;
    canvas.height = videoHeight;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!detections || detections.length === 0) return;

  detections.forEach((det) => {
    const box = det.boundingBox;
    if (!box) return;
    // Video mirror ko'rinishida bo'lgani uchun X koordinatasini moslashtiramiz
    const mirroredX = canvas.width - (box.originX + box.width);
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(mirroredX, box.originY, box.width, box.height, 10);
    } else {
      ctx.rect(mirroredX, box.originY, box.width, box.height);
    }
    ctx.stroke();

    ctx.fillStyle = 'rgba(34, 197, 94, 0.88)';
    ctx.fillRect(mirroredX, Math.max(0, box.originY - 22), 108, 20);
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 11px sans-serif';
    ctx.fillText('Yuz mavjud', mirroredX + 8, Math.max(14, box.originY - 8));
  });
}
