Ushbu Vite + React loyihasida Vercel deploy qilinganda "404: This page doesn't exist" xatosi chiqyapti. Hamma narsani o'zing tekshirib, quyidagi vazifalarni bajar:

1. Loyiha ildizida (package.json va index.html turgan joyda) `vercel.json` faylini yarat (agar bor bo'lsa, yangila) va SPA routing uchun rewrite qo'sh:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
