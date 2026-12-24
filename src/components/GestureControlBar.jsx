import React, { useEffect, useRef, useState } from 'react';
import {
  Hand,
  Camera,
  CameraOff,
  Pause,
  Play,
  LogIn,
  ChevronRight,
  ShoppingCart,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  GESTURES,
  GESTURE_LABELS,
  GestureStabilizer,
  classifyHandLandmarks,
} from '../vision/gestureController';
import {
  attachStreamToVideo,
  startLowResCamera,
  stopActiveCamera,
  subscribeCameraState,
} from '../vision/cameraManager';
import { drawHandOverlay, getHandLandmarker } from '../vision/handTracker';

export function GestureControlBar({ onOpenLogin, onActiveChange }) {
  const { selectedProduct, selectNextProduct, addToCart, showToast } = useStore();

  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [detectedGesture, setDetectedGesture] = useState(GESTURES.NONE);
  const [progress, setProgress] = useState(0);
  const [needsNeutral, setNeedsNeutral] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const activeRef = useRef(false);
  const pausedRef = useRef(false);
  const stabilizerRef = useRef(new GestureStabilizer(1000));

  // Eng so'nggi callback va tanlangan mahsulotni ref orqali olish
  const actionsRef = useRef({
    onOpenLogin,
    selectNextProduct,
    addToCart,
    selectedProduct,
    showToast,
  });

  useEffect(() => {
    actionsRef.current = {
      onOpenLogin,
      selectNextProduct,
      addToCart,
      selectedProduct,
      showToast,
    };
  }, [onOpenLogin, selectNextProduct, addToCart, selectedProduct, showToast]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Video elementi DOMga chiqqach streamni bog'lash
  useEffect(() => {
    if (enabled && videoRef.current && streamRef.current) {
      attachStreamToVideo(videoRef.current, streamRef.current);
    }
  }, [enabled]);

  const stopHandCamera = () => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current = null;
    stopActiveCamera('hand');
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    stabilizerRef.current.reset();
    setEnabled(false);
    setLoading(false);
    setPaused(false);
    setDetectedGesture(GESTURES.NONE);
    setProgress(0);
    setNeedsNeutral(false);
    onActiveChange?.(false);
  };

  useEffect(() => {
    const unsub = subscribeCameraState((state) => {
      if (activeRef.current && state.activeOwner !== 'hand') {
        activeRef.current = false;
        streamRef.current = null;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        stabilizerRef.current.reset();
        setEnabled(false);
        setLoading(false);
        setPaused(false);
        setDetectedGesture(GESTURES.NONE);
        setProgress(0);
        onActiveChange?.(false);
      }
    });

    return () => {
      unsub();
      stopHandCamera();
    };
  }, []);

  const triggerGestureAction = (action) => {
    const {
      onOpenLogin: openLogin,
      selectNextProduct: nextProd,
      addToCart: addCart,
      selectedProduct: currentProd,
      showToast: notify,
    } = actionsRef.current;

    if (action === GESTURES.OPEN_PALM) {
      notify('Ochiq kaft: kirish oynasi ochildi');
      openLogin();
    } else if (action === GESTURES.TWO_FINGERS) {
      nextProd();
    } else if (action === GESTURES.PINCH) {
      if (currentProd) {
        addCart(currentProd);
      }
    } else if (action === GESTURES.FIST) {
      setPaused(true);
      pausedRef.current = true;
      stabilizerRef.current.reset();
      notify('Musht: qo‘l boshqaruvi pauza qilindi', 'slate');
    }
  };

  const handleStartHandTracking = async () => {
    setCameraError('');
    setLoading(true);

    let stream;
    try {
      stream = await startLowResCamera('hand', videoRef.current);
    } catch (err) {
      setLoading(false);
      stopHandCamera();
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError(
          "Kamera ruxsati rad etildi. Quyidagi oddiy tugmalar yordamida boshqarishda davom etishingiz mumkin."
        );
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraError(
          "Qurilmada kamera topilmadi. Oddiy tugmalar har doim ishlaydi."
        );
      } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
        setCameraError(
          "Kamera boshqa dastur tomonidan band qilingan. Boshqa oynani yopib qayta urinib ko‘ring."
        );
      } else {
        setCameraError(
          `Kamera ishga tushmadi (${err?.message || "noma'lum xato"}). Oddiy tugmalar har doim ishlaydi.`
        );
      }
      return;
    }

    // Stream olindi — darhol video oynasini ko'rsatamiz
    streamRef.current = stream;
    activeRef.current = true;
    setEnabled(true);
    setPaused(false);
    pausedRef.current = false;
    onActiveChange?.(true);

    try {
      const handLandmarker = await getHandLandmarker();
      if (!activeRef.current) return;

      setLoading(false);

      let lastDetectMs = 0;

      const loop = (now) => {
        if (!activeRef.current) return;

        const video = videoRef.current;
        if (
          !pausedRef.current &&
          video &&
          video.readyState >= 2 &&
          video.videoWidth > 0 &&
          now - lastDetectMs >= 130
        ) {
          lastDetectMs = now;
          try {
            const result = handLandmarker.detectForVideo(video, performance.now());
            const landmarks = result?.landmarks?.[0] || null;
            drawHandOverlay(canvasRef.current, landmarks, video.videoWidth, video.videoHeight);

            const rawGesture = classifyHandLandmarks(landmarks);
            const state = stabilizerRef.current.update(rawGesture, now);

            setDetectedGesture(state.gesture);
            setProgress(state.progress);
            setNeedsNeutral(state.needsNeutral);

            if (state.triggeredAction) {
              triggerGestureAction(state.triggeredAction);
            }
          } catch {
            // frame skip
          }
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      setLoading(false);
      setCameraError(
        `Kamera yoqildi, lekin qo‘l detektori yuklanmadi (${err?.message || 'xato'}).`
      );
    }
  };

  return (
    <section
      aria-label="Qo'l bilan boshqarish paneli"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-brand-mint text-brand-teal flex items-center justify-center shrink-0">
            <Hand className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-brand-navy leading-snug">
              Qo‘l ishoralari bilan boshqarish (ixtiyoriy)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Kamera faqat siz yoqqaningizda ishlaydi (320×240, 1 soniya barqarorlik).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!enabled ? (
            <button
              type="button"
              onClick={handleStartHandTracking}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealHover disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              <Camera className="w-4 h-4" />
              <span>{loading ? 'Yuklanmoqda...' : 'Qo‘l boshqaruvini yoqish'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-brand-navy text-sm font-semibold transition"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>{paused ? 'Davom etish' : 'Pauza'}</span>
              </button>
              <button
                type="button"
                onClick={stopHandCamera}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
              >
                <CameraOff className="w-4 h-4" />
                <span>Stop</span>
              </button>
            </>
          )}
        </div>
      </div>

      {cameraError && (
        <div
          data-testid="gesture-error-box"
          className="mt-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800"
        >
          {cameraError}
        </div>
      )}

      {enabled && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-50 rounded-2xl p-3 border border-slate-200">
          <div className="relative w-full max-w-[240px] mx-auto md:mx-0 aspect-[4/3] rounded-xl overflow-hidden bg-brand-navy border border-slate-700">
            <video
              ref={videoRef}
              muted
              playsInline
              autoPlay
              className="w-full h-full object-cover -scale-x-100"
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Aniqlangan ishora
              </span>
              <span
                data-testid="gesture-status-badge"
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-brand-navy"
              >
                {loading
                  ? 'Qo‘l modeli yuklanmoqda...'
                  : paused
                  ? 'Pauza holatida'
                  : GESTURE_LABELS[detectedGesture]}
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-brand-teal transition-all duration-100"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <p className="text-xs text-slate-600">
              {loading
                ? 'Kamera yoqildi. MediaPipe Hand Tracking modeli tayyorlanmoqda...'
                : paused
                ? 'Pauza yoqilgan. Davom etish uchun "Davom etish" tugmasini bosing.'
                : needsNeutral
                ? 'Amal bajarildi! Keyingi harakat uchun qo‘lni neytral holatga qaytaring.'
                : 'Ishorani 1 soniya barqaror ushlab turing.'}
            </p>
          </div>
        </div>
      )}

      {/* Har bir gesture uchun oddiy zaxira tugmalar + qo'llanma */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onOpenLogin}
          className="min-w-0 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-brand-teal hover:bg-brand-mint/40 text-left transition"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-brand-teal">5 barmoq (Kaft)</span>
            <span className="block text-xs font-semibold text-brand-navy truncate">
              Kirish oynasi
            </span>
          </div>
          <LogIn className="w-4 h-4 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={selectNextProduct}
          className="min-w-0 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-brand-teal hover:bg-brand-mint/40 text-left transition"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-brand-teal">2 barmoq</span>
            <span className="block text-xs font-semibold text-brand-navy truncate">
              Keyingi mahsulot
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => selectedProduct && addToCart(selectedProduct)}
          disabled={!selectedProduct}
          className="min-w-0 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-brand-teal hover:bg-brand-mint/40 disabled:opacity-50 text-left transition"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-brand-teal">Pinch (2 barmoq uchi)</span>
            <span className="block text-xs font-semibold text-brand-navy truncate">
              Tanlanganni savatga
            </span>
          </div>
          <ShoppingCart className="w-4 h-4 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => (enabled ? setPaused((p) => !p) : showToast('Kamera hozir o‘chiq', 'slate'))}
          className="min-w-0 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-brand-teal hover:bg-brand-mint/40 text-left transition"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-brand-teal">Musht</span>
            <span className="block text-xs font-semibold text-brand-navy truncate">
              Kamerani pauza qilish
            </span>
          </div>
          <Pause className="w-4 h-4 text-slate-500 shrink-0" />
        </button>
      </div>
    </section>
  );
}
