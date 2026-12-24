# LOYIHA: FACE SHOP — Aqlli Internet Magazin (Computer Vision bilan)

Ushbu hujjatda 6 ta vazifa rasmidagi (Mission 01–06) barcha talablar, texnologik stek, dizayn qoidalari, kamera va qo'l ishoralari mantiqi hamda yakuniy test mezonlari jamlangan.

---

## 1. Loyiha Maqsadi va Umumiy Tavsif (Mission 01)
- **Nomi:** FACE SHOP — Kelajak internet magazini (Texnika va aksessuarlar)
- **Maqsad:** Brauzerda to'liq ishlaydigan, chiroyli va tezkor elektronika internet magazini yaratish. Xaridor mahsulotlarni qidiradi, kategoriya bo'yicha saralaydi, tafsilotlarni ko'radi, sevimlilarga va savatga qo'shadi. Kamera (yuz mavjudligini tekshirish) va qo'l ishoralari (gesture control) magazin bilan ishlashni yanada qiziqarli qiladi.
- **Cheklovlar:** Haqiqiy to'lov, haqiqiy mijoz ma'lumotlari va pullik API ishlatilmaydi. Barcha ma'lumotlar faqat demo ko'rinishida brauzer `localStorage` da saqlanadi.
- **Texnologiyalar Steki:**
  - React + Vite
  - Tailwind CSS
  - Lucide React (ikonkalar)
  - Computer Vision: `@mediapipe/tasks-vision` (MediaPipe FaceDetector & HandLandmarker — brauzer ichida bepul va offline/CDN model bilan ishlaydi)
  - Ma'lumot saqlash: `localStorage` (savatcha, sevimlilar, demo profillar)
  - Testlash: Vitest (va JS/DOM tekshiruvlari)

---

## 2. Premium Magazin Dizayni (Mission 03 — 2-qadam)
- **Ranglar va uslub:**
  - Oq fon (`#FFFFFF` / `#F8FAFC`)
  - To'q ko'k asosiy matn va sarlavha paneli (`#0F172A`)
  - Yashil-ko'k asosiy tugmalar (`#007F79`)
  - Yumaloq burchaklar (`12–16 px`, ya'ni `rounded-xl` / `rounded-2xl`)
  - Ustunlar: Kompyuterda `3–4 ustun`, telefonda `1–2 ustun`
  - `360px` va `1280px` ekranlarda gorizontal scroll (`overflow-x`) bo'lmasligi shart.
- **Asosiy sahifa va bo'limlar:**
  - Yuqorida navigatsiya: `FACE SHOP` logotipi, `Katalog | Savat | Sevimlilar | Profil` va qidiruv maydoni (`Mahsulot qidirish...`).
  - Katta banner: `"Kelajak magaziniga xush kelibsiz!"` (`Texnika va aksessuarlar`).
  - Kategoriyalar filtri (masalan: Barchasi, Audio, Klaviatura va sichqoncha, Ekran va kamera, Aksessuarlar).
  - Kamida **12 ta namunaviy mahsulot**, barchasi **mahalliy SVG rasmlar** bilan (masalan: Quloqchin `199 000 so'm`, Klaviatura `299 000 so'm`, Sichqoncha `99 000 so'm` va boshqalar).
  - Har bir mahsulot kartochkasida: mahalliy SVG rasm, nom, narx (`so'm` formatida), sevimli (yurakcha) tugmasi va `Savatga qo'shish` tugmasi.
  - Mahsulot ustiga bosilganda **Mahsulot tafsilotlari** oynasi (modal) ochiladi.
  - **Savat** sahifasi/paneli: mahsulot qo'shish, sonini oshirish/kamaytirish (`+`/`-`), o'chirish, jami narxni hisoblash va demo buyurtma berish (real pul emas).
  - **Sevimlilar** sahifasi/bo'limi: yoqtirilgan mahsulotlarni ko'rish va savatga qo'shish.

---

## 3. Kamera va Demo Kirish (Mission 04 — 3-qadam)
- **Yuz detektori (`FaceDetector`):**
  - Faqat foydalanuvchi kamera tugmasini bosib ruxsat berganda ishga tushadi.
  - Kamera ruxsati rad etilsa yoki kamera topilmasa, sayt buzilmasdan tushunarli xabar chiqaradi va oddiy formadan foydalanishda davom etadi.
  - Yuz aniqlansa kamera oynasida **yashil ramka** chiziladi va holat `"Kamera: yuz mavjud"` deb yangilanadi. Yuz yo'qolsa `"Kamera: yuz mavjud emas"` holatiga qaytadi.
  - **Stop** tugmasi kamera oqimini (`MediaStream` tracklarini) darhol to'xtatadi.
- **Demo profil va xavfsizlik qoidalari:**
  - Birinchi kirishda: demo ism va email kiritiladi (masalan, `Demo Ali`, `ali@example.com`).
  - Keyingi kirishda: `localStorage` da saqlangan demo profilni tanlab `"Kirishni tasdiqlash"` bosiladi va `"Xush kelibsiz, Demo Ali!"` chiqadi.
  - `localStorage` da **faqat** demo ism va email saqlanadi — rasm, yuz vektori yoki biometrik ma'lumot **mutlaqo saqlanmaydi**.
  - Kamera orqali shaxsni aniqladim deb yozilmaydi: kamera faqat yuz borligini tekshiradi, boshqa yuzni shaxs deb tanimaydi.
  - Demo kirish alohida `"Kirishni tasdiqlash"` tugmasi bilan tasdiqlanadi.
  - **Haqiqiy Face ID (Bonus ma'lumot):** WebAuthn / Passkey haqida qisqa tushuntirish (qurilma yuz/barmoq izi/PIN + server challenge kerakligi).

---

## 4. Qo'l Ishoralari Bilan Boshqarish (Mission 05 — 4-qadam)
- **Hand Tracking moduli (`HandLandmarker`):**
  - Kamera **faqat foydalanuvchi yoqqanida** ishlaydi.
  - **1 soniya barqarorlik va takrorlanishdan himoya (debounce + neytral holat):**
    - Har bir ishora **kamida 1 soniya** uzluksiz barqaror turganda **1 marta** ishlaydi.
    - Keyingi harakat qabul qilinishi uchun qo'l **neytral holatga** qaytishi shart (takroriy qo'shilish yoki qayta ochilishning oldini olish uchun).
  - **4 ta qo'l ishorasi:**
    1. **5 barmoq (ochiq kaft)** — Kamerali kirish oynasini ochish (1 marta).
    2. **2 barmoq** — Katalogdagi keyingi mahsulotni tanlash (tanlangan mahsulot ajratib ko'rsatiladi).
    3. **Pinch (bosh va ko'rsatkich barmoqni yaqinlashtirish)** — Tanlangan mahsulotni savatga 1 marta qo'shish.
    4. **Musht** — Kamera boshqaruvini pauza qilish.
  - **Kuchsiz kompyuter optimizatsiyasi:**
    - Kamera o'lchami: `320×240`
    - **Bir vaqtda bitta detektor:** Yuz detektori yoqilganda qo'l detektori to'xtatiladi, qo'l detektori yoqilganda yuz detektori to'xtatiladi.
    - Tahlil tezligi: **sekundiga 5–10 tahlil** (`~120ms` interval).
  - **Xavfsizlik va zaxira tugmalar:**
    - Har bir ishora bajaradigan amal uchun **oddiy tugma** ham mavjud bo'ladi (kamera ishlamasa ham barcha funksiyalar ishlaydi).
    - Gesture hech qachon autentifikatsiya yoki to'lovni tasdiqlamaydi.

---

## 5. Yakuniy Testlar va Topshirish Mezonlari (Mission 06 — 5-qadam)
Tekshirilishi shart bo'lgan 8 ta mezon:
1. 12 ta mahsulot ko'rinadi; qidiruv va kategoriya ishlaydi.
2. Savatga qo'shish, sonini o'zgartirish, o'chirish va jami narx ishlaydi.
3. Demo profil qayta ochilganda ism bilan salomlashadi.
4. Kamera ruxsati rad etilsa sayt buzilmaydi.
5. Yuz yo'qolsa holat yangilanadi; boshqa yuzni shaxs deb tanimaydi.
6. Kaft bir marta oynani ochadi; pinch savatga takror qo'shmaydi.
7. Stop bosilganda kamera oqimi to'xtaydi.
8. 360px ekranda horizontal scroll yo'q.

Topshirish materiallari: loyiha papkasi, 3 ta interfeys skrinshoti (yuzsiz), `README.md` va test natijalari.
