/**
 * Yagona kamera boshqaruvchisi (320x240, kuchsiz kompyuterlar uchun optimallashtirilgan).
 * Bir vaqtda faqat bitta detektor (yuz YOKI qo'l) kamera oqimidan foydalanadi.
 */

let activeOwner = null; // 'face' | 'hand' | null
let activeStream = null;
const listeners = new Set();

function notify() {
  const snapshot = getCameraState();
  listeners.forEach((cb) => cb(snapshot));
}

export function getCameraState() {
  return {
    activeOwner,
    isActive: Boolean(activeStream),
  };
}

export function subscribeCameraState(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function stopActiveCamera(owner = null) {
  if (owner && activeOwner && activeOwner !== owner) {
    return;
  }
  if (activeStream) {
    activeStream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // ignore stop errors
      }
    });
    activeStream = null;
  }
  activeOwner = null;
  notify();
}

export async function attachStreamToVideo(videoElement, stream) {
  if (!videoElement || !stream) return;
  if (videoElement.srcObject !== stream) {
    videoElement.srcObject = stream;
  }
  try {
    await videoElement.play();
  } catch {
    // autoplay policies handled by muted/playsInline
  }
}

export async function startLowResCamera(owner, videoElement = null) {
  // Bir vaqtda bitta detektor ishlashi uchun avvalgisini to'xtatamiz
  if (activeStream) {
    stopActiveCamera();
  }

  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    const err = new Error('Brauzer kamerani qo‘llab-quvvatlamaydi (HTTPS yoki localhost kerak).');
    err.code = 'UNSUPPORTED';
    throw err;
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 320 },
        height: { ideal: 240 },
        facingMode: 'user',
      },
      audio: false,
    });
  } catch (err) {
    // Ba'zi USB kameralar facingMode/o'lcham cheklovida OverconstrainedError berishi mumkin
    if (err?.name === 'OverconstrainedError' || err?.name === 'ConstraintNotSatisfiedError') {
      stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
    } else {
      throw err;
    }
  }

  activeStream = stream;
  activeOwner = owner;

  if (videoElement) {
    await attachStreamToVideo(videoElement, stream);
  }

  notify();
  return stream;
}
