# FACE SHOP — Qilingan Ishlar Hisoboti
 npm.cmd run dev 

Ushbu faylda 6 ta topshiriq rasmi (Mission 01–06) asosida `FACE SHOP` aqlli internet magazinini yaratish jarayonida bajarilgan barcha ishlar bosqichma-bosqich yozib borildi.

---

## 1-bosqich: Rasmlardagi talablarni tahlil qilish va reja tuzish
- 6 ta yuklangan rasm (`FACE SHOP / MISSION 01, 03, 04, 05, 06`) to'liq o'rganib chiqildi.
- Ishchi muhit tekshirildi: Node.js `v24.13.1`, `npm.cmd` `11.8.0`, Python `3.14.3`, Google Chrome va Microsoft Edge mavjudligi aniqlandi.
- `Pro-kurs` papkasida tayyor Computer Vision moduli qidirildi; topilmagani uchun `@mediapipe/tasks-vision` asosida qayta ishlatiladigan modulli `FaceDetector` va `HandLandmarker` yaratishga qaror qilindi.
- Barcha talablar [magazin.md](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/magazin.md) fayliga yozildi.

---

## 2-bosqich: Loyiha asosini yaratish (React + Vite + Tailwind CSS)
- [package.json](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/package.json), [vite.config.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/vite.config.js), [tailwind.config.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/tailwind.config.js), [postcss.config.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/postcss.config.js), [index.html](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/index.html) va [src/index.css](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/index.css) yaratildi.
- `npm.cmd install` orqali `react`, `react-dom`, `lucide-react`, `@mediapipe/tasks-vision`, `tailwindcss`, `vite`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` paketlari (`235` ta paket) o'rnatildi.
- MediaPipe WASM fayllari `node_modules/@mediapipe/tasks-vision/wasm` dan `public/wasm/` papkasiga nusxalandi (brauzerda tez va barqaror yuklanishi uchun).

---

## 3-bosqich: Premium magazin dizayni va funksiyalari (Mission 03)
- [src/data/products.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/data/products.js): 12 ta elektronika mahsuloti (`Quloqchin Pro X` 199 000 so'm, `Mexanik Klaviatura RGB` 299 000 so'm, `Simsiz Sichqoncha Air` 99 000 so'm va boshqalar), 5 ta kategoriya (`Barchasi`, `Audio`, `Klaviatura va sichqoncha`, `Ekran va kamera`, `Aksessuarlar`) va `formatPrice` funksiyasi yaratildi.
- [src/components/ProductIllustration.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/ProductIllustration.jsx): barcha 12 ta mahsulot uchun mahalliy SVG rasmlar yozildi (tashqi rasm URL ishlatilmadi).
- [src/context/StoreContext.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/context/StoreContext.jsx): savatcha, sevimlilar, demo profillar (`localStorage`), jonli qidiruv, kategoriya filtri, mahsulot tanlash indeksi va bildirishnoma holatlari yaratildi.
- UI komponentlari yaratildi:
  - [src/components/Navbar.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/Navbar.jsx): to'q ko'k (`#0F172A`) sarlavha, `FACE SHOP` logotipi, `Katalog`, `Sevimlilar`, `Savat`, `Profil` va `Kirish` tugmalari.
  - [src/components/ProductCard.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/ProductCard.jsx): SVG rasm, badge, sevimli tugmasi, narx (`so'm`), `#007F79` `Savatga qo'shish` tugmasi va tafsilotlar tugmasi.
  - [src/components/ProductDetailModal.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/ProductDetailModal.jsx): mahsulot tavsifi va texnik xususiyatlari modali.
  - [src/components/CartView.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/CartView.jsx): `+` / `-` soni o'zgartirish, o'chirish, jami narx va demo buyurtma tasdiqlash.
  - [src/components/FavoritesView.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/FavoritesView.jsx): yoqtirilgan mahsulotlar sahifasi.

---

## 4-bosqich: Computer Vision — Kamerali kirish va Qo'l bilan boshqarish (Mission 04 & 05)
- [src/vision/cameraManager.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/vision/cameraManager.js):
  - `320×240` o'lchamdagi kamera oqimini boshqaradi.
  - Bir vaqtda faqat bitta detektor (`face` yoki `hand`) ishlashini kafolatlaydi.
  - `stopActiveCamera()` barcha `MediaStream` tracklarini darhol to'xtatadi.
- [src/vision/faceDetector.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/vision/faceDetector.js):
  - MediaPipe `FaceDetector` orqali yuz bor/yo'qligini aniqlaydi va `<canvas>` da yashil ramka chizadi.
- [src/vision/handTracker.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/vision/handTracker.js):
  - MediaPipe `HandLandmarker` (`numHands: 1`, CPU) orqali qo'l nuqtalarini oladi va `<canvas>` da chizadi.
- [src/vision/gestureController.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/vision/gestureController.js):
  - 4 ta ishorani aniqlaydi: `OPEN_PALM` (5 barmoq), `TWO_FINGERS` (2 barmoq), `PINCH` (bosh va ko'rsatkich barmoq), `FIST` (musht).
  - `GestureStabilizer(1000)`: har bir ishora **1 soniya** uzluksiz barqaror turganda 1 marta ishlaydi va keyingi harakatgacha qo'l **neytral holatga** qaytishini talab qiladi.
- [src/components/CameraLoginPanel.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/CameraLoginPanel.jsx):
  - `Kamera: yuz mavjud / mavjud emas` holati, yashil ramka, `Stop` tugmasi, kamera ruxsati rad etilganda xatosiz ishlash.
  - `localStorage` da **faqat** demo ism va email saqlanadi (rasm, yuz vektori yoki biometrik ma'lumot saqlanmaydi).
  - Qayta ochilganda `"Xush kelibsiz, <Ism>!"` chiqadi; WebAuthn / Passkey haqida qisqa tushuntirish qo'shildi.
- [src/components/GestureControlBar.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/GestureControlBar.jsx):
  - Sekundiga ~8 tahlil (`130ms` interval) bilan qo'l ishoralarini boshqaradi va har bir amal uchun oddiy zaxira tugmalarni taqdim etadi.

---

## 5-bosqich: Testlar, Responsive Tekshiruv va Yakuniy Natijalar (Mission 06)
- **Avtomatlashtirilgan testlar (`npm.cmd test` — Vitest):**
  - [src/test/gestureController.test.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/test/gestureController.test.js): `5/5` test muvaffaqiyatli o'tdi (4 ta gesture klassifikatsiyasi + 1 soniya barqarorlik va neytral holat himoyasi).
  - [src/test/storeApp.test.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/test/storeApp.test.jsx): `5/5` test muvaffaqiyatli o'tdi (12 ta mahsulot, qidiruv/kategoriya, savat/jami narx, demo profil biometriyasiz saqlash + qayta salomlashish, kamera ruxsati rad etilishi va `Stop` tugmasi).
  - Jami: **2 ta test fayli, 10/10 test muvaffaqiyatli o'tdi.**
- **Production Build (`npm.cmd run build`):**
  - `vite build` xatosiz yakunlandi (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`).
- **360px va 1280px Brauzer (Chrome CDP) tekshiruvi:**
  - `360×800` ekranda: `innerWidth: 360`, `scrollWidth: 360`, `bodyScrollWidth: 360` (gorizontal scroll yo'q!).
  - `1280×900` ekranda: `innerWidth: 1280`, `scrollWidth: 1265`, `bodyScrollWidth: 1265` (gorizontal scroll yo'q!).
- **3 ta yuzsiz interfeys skrinshoti olindi va vizual tekshirildi:**
  - [screenshots/1_katalog_desktop_1280px.png](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/screenshots/1_katalog_desktop_1280px.png)
  - [screenshots/2_katalog_mobile_360px.png](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/screenshots/2_katalog_mobile_360px.png)
  - [screenshots/3_profil_kirish_1280px.png](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/screenshots/3_profil_kirish_1280px.png)
- [README.md](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/README.md) yaratildi.

---

## 6-bosqich: Kamera ishga tushishi va MediaPipe modellarini mahalliylashtirish
- **Aniqlangan muammolar:**
  1. `GestureControlBar.jsx` da `<video>` elementi `enabled` holatidan keyin mount bo‘lgani uchun `startLowResCamera` vaqtida `videoRef.current` `null` bo‘lib qolayotgan edi.
  2. `CameraLoginPanel.jsx` da `<video>` modeli yuklanguncha `hidden` holatda qolib, `getFaceDetector()` tugashini kutib turar edi.
  3. MediaPipe `.tflite` va `.task` modellari tashqi `storage.googleapis.com` dan yuklanayotgani uchun sekin yoki cheklangan tarmoqlarda uzoq kuttirar edi.
- **Kiritilgan tuzatishlar:**
  - MediaPipe modellari mahalliy `public/models/` papkasiga yuklab qo‘yildi (`blaze_face_short_range.tflite` — `229 746` bayt, `hand_landmarker.task` — `7 819 105` bayt).
  - [src/vision/cameraManager.js](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/vision/cameraManager.js) ga `attachStreamToVideo` va `OverconstrainedError` uchun `{ video: true }` zaxira rejimi qo‘shildi.
  - [src/components/CameraLoginPanel.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/CameraLoginPanel.jsx) va [src/components/GestureControlBar.jsx](file:///C:/Users/User/Desktop/Pro-kurs/3-oy/magazin/src/components/GestureControlBar.jsx) da kamera ruxsati berilishi bilanoq jonli video oqimi darhol ko‘rsatiladigan qilindi va `useEffect` orqali `srcObject` bog‘lanishi kafolatlandi; `NotFoundError` va `NotReadableError` uchun aniq xabarlar qo‘shildi.
- **Qayta tekshiruv natijalari:**
  - `npm.cmd test`: `10/10` test muvaffaqiyatli o‘tdi.
  - `npm.cmd run build`: `vite build` xatosiz yakunlandi.
  - Headless Chrome (virtual kamera `--use-fake-device-for-media-stream`) tekshiruvi:
    - Yuz kamerasi: `videoWidth: 320, videoHeight: 240, readyState: 4, paused: false, hasSrcObject: true`, badge: `"Kamera: yuz mavjud emas"`.
    - Qo‘l kamerasi: `videoWidth: 320, videoHeight: 240, readyState: 4, paused: false, hasSrcObject: true`, badge: `"Qo'l ko'rinmayapti"`.
