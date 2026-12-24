import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  LogOut,
  Info,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  attachStreamToVideo,
  startLowResCamera,
  stopActiveCamera,
  subscribeCameraState,
} from '../vision/cameraManager';
import { drawFaceOverlay, getFaceDetector } from '../vision/faceDetector';

export function CameraLoginPanel({ onSuccess, isModal = false }) {
  const { profiles, currentUser, confirmDemoLogin, logoutDemo } = useStore();

  const [name, setName] = useState(currentUser?.name || 'Demo Ali');
  const [email, setEmail] = useState(currentUser?.email || 'ali@example.com');
  const [errorMsg, setErrorMsg] = useState('');

  // Kamera va yuz detektori holatlari
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("Kamera: o'chiq");
  const [facePresent, setFacePresent] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [loadingModel, setLoadingModel] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const activeRef = useRef(false);

  const stopFaceCamera = () => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current = null;
    stopActiveCamera('face');
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setCameraOn(false);
    setLoadingModel(false);
    setFacePresent(false);
    setCameraStatus("Kamera: o'chiq");
  };

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      attachStreamToVideo(videoRef.current, streamRef.current);
    }
  }, [cameraOn]);

  useEffect(() => {
    const unsub = subscribeCameraState((state) => {
      if (activeRef.current && state.activeOwner !== 'face') {
        activeRef.current = false;
        streamRef.current = null;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        setCameraOn(false);
        setLoadingModel(false);
        setFacePresent(false);
        setCameraStatus("Kamera: o'chiq");
      }
    });

    return () => {
      unsub();
      stopFaceCamera();
    };
  }, []);

  const handleStartCamera = async () => {
    setCameraError('');
    setCameraStatus('Kamera: ruxsat kutilmoqda...');
    setLoadingModel(true);

    let stream;
    try {
      stream = await startLowResCamera('face', videoRef.current);
    } catch (err) {
      setLoadingModel(false);
      stopFaceCamera();
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError(
          "Kamera ruxsati rad etildi. Xavotir olmang — sayt va demo kirish oddiy tugmalar bilan to'liq ishlaydi."
        );
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraError(
          "Qurilmada kamera topilmadi. Demo kirishni kamera siz ham tasdiqlashingiz mumkin."
        );
      } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
        setCameraError(
          "Kamera boshqa dastur tomonidan band qilingan. Boshqa ilovani yopib qayta urinib ko‘ring."
        );
      } else {
        setCameraError(
          `Kamera ishga tushmadi (${err?.message || "noma'lum xato"}). Demo kirishni kamera siz ham tasdiqlashingiz mumkin.`
        );
      }
      setCameraStatus("Kamera: o'chiq");
      return;
    }

    // Kamera ruxsati berilishi bilanoq jonli tasvirni ko'rsatamiz
    streamRef.current = stream;
    activeRef.current = true;
    setCameraOn(true);
    setCameraStatus('Kamera: model yuklanmoqda...');

    if (videoRef.current) {
      await attachStreamToVideo(videoRef.current, stream);
    }

    try {
      const detector = await getFaceDetector();
      if (!activeRef.current) return;

      setLoadingModel(false);
      setCameraStatus('Kamera: yuz mavjud emas');

      let lastDetectMs = 0;

      const loop = (now) => {
        if (!activeRef.current) return;

        const video = videoRef.current;
        if (
          video &&
          video.readyState >= 2 &&
          video.videoWidth > 0 &&
          now - lastDetectMs >= 130
        ) {
          lastDetectMs = now;
          try {
            const result = detector.detectForVideo(video, performance.now());
            const detections = result?.detections || [];
            const hasFace = detections.length > 0;
            setFacePresent(hasFace);
            setCameraStatus(hasFace ? 'Kamera: yuz mavjud' : 'Kamera: yuz mavjud emas');
            drawFaceOverlay(canvasRef.current, detections, video.videoWidth, video.videoHeight);
          } catch {
            // frame skip
          }
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      setLoadingModel(false);
      setCameraStatus('Kamera yoqildi (detektor yuklanmadi)');
      setCameraError(
        `Kamera tasviri yoqildi, lekin yuz detektori yuklanmadi (${err?.message || 'xato'}).`
      );
    }
  };

  const handleSelectSavedProfile = (profile) => {
    setName(profile.name);
    setEmail(profile.email);
    setErrorMsg('');
  };

  const handleConfirmLogin = (e) => {
    e.preventDefault();
    const res = confirmDemoLogin({ name, email });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setErrorMsg('');
    if (isModal && onSuccess) {
      stopFaceCamera();
      onSuccess();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Chap panel: Kamera va yuz mavjudligi */}
      <div className="bg-brand-navy text-white rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-sm font-bold tracking-wide">Kamera tekshiruvi (320×240)</span>
          <span
            data-testid="face-status-badge"
            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              facePresent
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                : cameraOn
                ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                : 'bg-slate-700 text-slate-300'
            }`}
          >
            {cameraStatus}
          </span>
        </div>

        <div
          className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border-2 flex items-center justify-center transition-colors ${
            facePresent ? 'border-emerald-400' : 'border-slate-700'
          }`}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className={`w-full h-full object-cover -scale-x-100 ${
              cameraOn ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0'
            }`}
          />
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full pointer-events-none ${
              cameraOn ? 'block' : 'hidden'
            }`}
          />

          {!cameraOn && (
            <div className="text-center px-4 relative z-10">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-3 text-teal-300">
                <Camera className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-200">
                {loadingModel ? 'Kamera ochilmoqda...' : "Kamera hozircha o'chiq"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Yuz borligini tekshirish uchun kamera tugmasini bosing.
              </p>
            </div>
          )}
        </div>

        {cameraError && (
          <div
            data-testid="camera-error-box"
            className="mt-3 rounded-xl bg-amber-500/15 border border-amber-400/30 px-3 py-2 text-xs text-amber-200"
          >
            {cameraError}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {!cameraOn ? (
            <button
              type="button"
              onClick={handleStartCamera}
              disabled={loadingModel}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealHover disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              <Camera className="w-4 h-4" />
              <span>{loadingModel ? 'Yuklanmoqda...' : 'Kamerani yoqish'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopFaceCamera}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
            >
              <CameraOff className="w-4 h-4" />
              <span>Stop</span>
            </button>
          )}
        </div>

        <p className="mt-3 text-[11px] text-slate-300 leading-relaxed">
          Eslatma: Kamera faqat yuz mavjudligini tekshiradi, shaxsni aniqlamaydi. Rasm, yuz vektori yoki biometrik ma’lumot saqlanmaydi.
        </p>
      </div>

      {/* O'ng panel: Demo profil va tasdiqlash */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        {currentUser ? (
          <div className="mb-4 rounded-xl bg-brand-mint border border-teal-200 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <UserCheck className="w-5 h-5 text-brand-teal shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-brand-navy truncate">
                  Xush kelibsiz, {currentUser.name}!
                </p>
                <p className="text-xs text-slate-600 truncate">{currentUser.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logoutDemo}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Chiqish</span>
            </button>
          </div>
        ) : (
          <div className="mb-4">
            <h3 className="text-xl font-extrabold text-brand-navy">Xush kelibsiz!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Demo ism va email kiriting yoki saqlangan demo profilni tanlang.
            </p>
          </div>
        )}

        {profiles.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Saqlangan demo profillar (localStorage):
            </p>
            <div className="flex flex-wrap gap-2">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectSavedProfile(p)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    email.trim().toLowerCase() === p.email
                      ? 'bg-brand-mint border-brand-teal text-brand-teal'
                      : 'bg-slate-50 border-slate-200 text-brand-navy hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleConfirmLogin} className="space-y-3">
          <div>
            <label htmlFor="demo-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Ism (demo)
            </label>
            <input
              id="demo-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Demo Ali"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-brand-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          <div>
            <label htmlFor="demo-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Email (demo)
            </label>
            <input
              id="demo-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ali@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-brand-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white font-semibold text-sm transition"
          >
            Kirishni tasdiqlash
          </button>
        </form>

        <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1.5">
          <p className="font-semibold text-brand-navy flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-brand-teal shrink-0" />
            <span>Haqiqiy Face ID — Bonus ma’lumot (WebAuthn / Passkey)</span>
          </p>
          <p className="leading-relaxed">
            Haqiqiy biometrik kirish WebAuthn/Passkey orqali qurilmaning o‘zida (yuz, barmoq izi yoki PIN) bajariladi va serverda tekshirilgan challenge talab qiladi.
          </p>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Kaft ishorasi = oynani ochish; kirish esa faqat tugma bilan tasdiqlanadi.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
