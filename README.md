# FACE SHOP — Aqlli Internet Magazin (nF-2803)

**FACE SHOP** — React, Vite, Tailwind CSS va MediaPipe Computer Vision (`FaceDetector` & `HandLandmarker`) yordamida yaratilgan zamonaviy elektronika va aksessuarlar internet magazini (demo loyiha).

## Asosiy imkoniyatlar

- **Premium magazin interfeysi:**
  - 12 ta elektronika mahsuloti (har biri mahalliy SVG rasm bilan).
  - Jonli qidiruv (`Mahsulot qidirish...`) va 5 ta kategoriya filtri.
  - Mahsulot tafsilotlari oynasi, Sevimlilar (`localStorage`) va Savat (`+`/`-`, o'chirish, jami narx `so'm`da).
  - `360px` (mobil, gorizontal scrollsiz) va `1280px` (kompyuter, 3–4 ustun) ekranlarga mos dizayn.
- **Kamerali demo kirish (Mission 04):**
  - MediaPipe `FaceDetector` orqali kamera oynasida yuz mavjudligini tekshiradi (`yashil ramka` + `Kamera: yuz mavjud / mavjud emas`).
  - `localStorage` da **faqat demo ism va email** saqlanadi; rasm, yuz vektori yoki biometrik ma'lumot **saqlanmaydi**.
  - Kamera shaxsni aniqlamaydi; kirish faqat `Kirishni tasdiqlash` tugmasi bilan tasdiqlanadi.
  - `Stop` tugmasi kamera oqimini darhol to'xtatadi; kamera ruxsati rad etilsa sayt oddiy rejimda ishlayveradi.
- **Qo'l ishoralari bilan boshqarish (Mission 05):**
  - MediaPipe `HandLandmarker` faqat foydalanuvchi yoqqanida `320×240` o'lchamda va sekundiga ~8 tahlil tezligida ishlaydi.
  - Bir vaqtda faqat bitta detektor (yuz yoki qo'l) ishlaydi.
  - Har bir ishora **1 soniya barqaror** turganda 1 marta ishlaydi va keyingi harakatgacha neytral holat talab qilinadi:
    - **5 barmoq (ochiq kaft)** — Kamerali kirish oynasini ochish
    - **2 barmoq** — Keyingi mahsulotni tanlash
    - **Pinch (bosh + ko'rsatkich)** — Tanlangan mahsulotni savatga qo'shish
    - **Musht** — Kamera boshqaruvini pauza qilish
  - Har bir amal uchun oddiy tugmalar ham mavjud.

## Ishga tushirish

```bash
npm install
npm run dev
```

Brauzerda ochish: `http://localhost:5173`

## Testlar va Build

```bash
npm test
npm run build
```

## Loyiha hujjatlari

- Talablar va reja: [magazin.md](./magazin.md)
- Bosqichma-bosqich ish hisoboti: [hisobot.md](./hisobot.md)
