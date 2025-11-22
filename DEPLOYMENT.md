# คู่มือการ Deploy ขึ้น Production

คู่มือนี้จะช่วยคุณ deploy โปรเจกต์ Areegator OCR Ultra ขึ้น Production บนแพลตฟอร์มต่างๆ

## 📋 สิ่งที่ต้องเตรียม

### 1. Gemini API Key
- ไปที่ [Google AI Studio](https://aistudio.google.com/apikey)
- สร้าง API Key ใหม่
- เก็บ API Key ไว้ใช้ในการตั้งค่า Environment Variables

### 2. Git Repository
- สร้าง repository บน GitHub/GitLab/Bitbucket
- Push code ขึ้น repository

---

## 🚀 วิธี Deploy บน Vercel (แนะนำ)

### ขั้นตอนการ Deploy:

1. **ไปที่ [Vercel](https://vercel.com)**
   - สมัคร/Login ด้วย GitHub account

2. **Import Project**
   - คลิก "Add New Project"
   - เลือก repository ของคุณ
   - Vercel จะ detect โปรเจกต์ Vite อัตโนมัติ

3. **ตั้งค่า Environment Variables**
   - ไปที่ Settings → Environment Variables
   - เพิ่มตัวแปร:
     - **Name:** `GEMINI_API_KEY`
     - **Value:** API Key ของคุณ
   - เลือก Environment: Production, Preview, Development

4. **Deploy**
   - คลิก "Deploy"
   - รอให้ build เสร็จ (ประมาณ 1-2 นาที)
   - ได้ URL สำหรับ Production แล้ว!

### ข้อดีของ Vercel:
- ✅ Deploy อัตโนมัติเมื่อ push code
- ✅ SSL Certificate ฟรี
- ✅ CDN เร็ว
- ✅ Preview Deployments สำหรับ PR

---

## 🌐 วิธี Deploy บน Netlify

### ขั้นตอนการ Deploy:

1. **ไปที่ [Netlify](https://netlify.com)**
   - สมัคร/Login ด้วย GitHub account

2. **Import Project**
   - คลิก "Add new site" → "Import an existing project"
   - เลือก repository ของคุณ

3. **ตั้งค่า Build Settings**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Netlify จะ detect อัตโนมัติจาก `netlify.toml`

4. **ตั้งค่า Environment Variables**
   - ไปที่ Site settings → Environment variables
   - เพิ่มตัวแปร:
     - **Key:** `GEMINI_API_KEY`
     - **Value:** API Key ของคุณ

5. **Deploy**
   - คลิก "Deploy site"
   - รอให้ build เสร็จ
   - ได้ URL สำหรับ Production แล้ว!

### ข้อดีของ Netlify:
- ✅ Deploy อัตโนมัติเมื่อ push code
- ✅ SSL Certificate ฟรี
- ✅ Form handling
- ✅ Serverless Functions

---

## 📦 วิธี Deploy บน GitHub Pages

### ขั้นตอนการ Deploy:

1. **ตั้งค่า GitHub Repository**
   - Push code ขึ้น GitHub
   - ไปที่ Settings → Secrets and variables → Actions

2. **เพิ่ม Secrets**
   - คลิก "New repository secret"
   - **Name:** `GEMINI_API_KEY`
   - **Value:** API Key ของคุณ
   - คลิก "Add secret"

3. **เปิดใช้งาน GitHub Pages**
   - ไปที่ Settings → Pages
   - Source: เลือก "GitHub Actions"
   - Save

4. **Deploy**
   - Push code ไปที่ branch `main` หรือ `master`
   - GitHub Actions จะ build และ deploy อัตโนมัติ
   - ไปที่ Settings → Pages เพื่อดู URL

### หมายเหตุ:
- URL จะเป็น: `https://[username].github.io/[repository-name]`
- ต้องรอสักครู่หลัง push เพื่อให้ build เสร็จ

---

## 🔧 การ Build สำหรับ Production แบบ Manual

### 1. สร้างไฟล์ `.env.production`
```bash
GEMINI_API_KEY=your_api_key_here
```

### 2. Build โปรเจกต์
```bash
npm install
npm run build
```

### 3. ไฟล์ที่ได้
- ไฟล์ทั้งหมดจะอยู่ในโฟลเดอร์ `dist/`
- Upload ไฟล์ใน `dist/` ไปยัง hosting service

### 4. Test Production Build
```bash
npm run preview
```

---

## ⚙️ Environment Variables

### สำหรับ Local Development:
สร้างไฟล์ `.env.local`:
```env
GEMINI_API_KEY=your_api_key_here
```

### สำหรับ Production:
ตั้งค่า Environment Variables ตามแพลตฟอร์มที่ใช้:
- **Vercel:** Settings → Environment Variables
- **Netlify:** Site settings → Environment variables
- **GitHub Pages:** Settings → Secrets and variables → Actions

---

## 🐛 Troubleshooting

### ปัญหา: API Key ไม่ทำงาน
- ✅ ตรวจสอบว่า Environment Variable ตั้งค่าถูกต้อง
- ✅ ตรวจสอบว่า API Key ยังใช้งานได้
- ✅ ตรวจสอบ Console ใน Browser เพื่อดู error

### ปัญหา: Build ล้มเหลว
- ✅ ตรวจสอบว่า `npm install` ทำงานได้
- ✅ ตรวจสอบว่า Node.js version ตรงกับที่ต้องการ (18+)
- ✅ ตรวจสอบ error logs ใน build output

### ปัญหา: หน้าเว็บไม่แสดงผล
- ✅ ตรวจสอบว่า build เสร็จสมบูรณ์
- ✅ ตรวจสอบว่า `dist/` folder มีไฟล์ครบ
- ✅ ตรวจสอบว่า hosting service ตั้งค่า root directory ถูกต้อง

---

## 📝 Checklist ก่อน Deploy

- [ ] มี Gemini API Key แล้ว
- [ ] Code ถูก push ขึ้น Git repository แล้ว
- [ ] Environment Variables ตั้งค่าแล้ว
- [ ] Build ผ่านแล้ว (`npm run build`)
- [ ] Test production build แล้ว (`npm run preview`)
- [ ] ตรวจสอบ Console ไม่มี error

---

## 🔒 Security Best Practices

1. **อย่า commit API Key ลง Git**
   - ใช้ `.gitignore` เพื่อ ignore `.env.local`
   - ใช้ Environment Variables ของ hosting service

2. **ใช้ Environment Variables**
   - อย่า hardcode API Key ใน code
   - ใช้ Environment Variables เสมอ

3. **จำกัด API Key Permissions**
   - ตั้งค่า API Key ให้มี permissions ที่จำเป็นเท่านั้น
   - หมุนเวียน API Key เป็นประจำ

---

## 📞 Support

หากมีปัญหาหรือคำถาม:
- ตรวจสอบ [Vite Documentation](https://vitejs.dev/)
- ตรวจสอบ [React Documentation](https://react.dev/)
- ตรวจสอบ [Google Gemini API Documentation](https://ai.google.dev/docs)

---

**Happy Deploying! 🚀**



