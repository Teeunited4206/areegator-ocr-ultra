# ✅ Production Deployment Checklist

ใช้ checklist นี้เพื่อให้แน่ใจว่าโปรเจกต์พร้อมสำหรับ Production

## 📋 Pre-Deployment Checklist

### 1. Code Preparation
- [ ] Code ถูก push ขึ้น Git repository แล้ว
- [ ] ไม่มี console.log หรือ debug code ที่ไม่จำเป็น
- [ ] Error handling ครบถ้วน
- [ ] Code ผ่าน linting และไม่มี errors

### 2. Environment Variables
- [ ] มี Gemini API Key แล้ว
- [ ] ตั้งค่า Environment Variable `GEMINI_API_KEY` ใน hosting platform
- [ ] ไม่มี API Key hardcode ใน code
- [ ] `.env` files ถูก ignore ใน `.gitignore`

### 3. Build & Test
- [ ] `npm install` ทำงานได้
- [ ] `npm run build` ทำงานได้และไม่มี errors
- [ ] `npm run preview` ทำงานได้และทดสอบแล้ว
- [ ] ไฟล์ใน `dist/` folder ครบถ้วน

### 4. Configuration Files
- [ ] `package.json` มี scripts ที่จำเป็น
- [ ] `vite.config.ts` ตั้งค่าถูกต้อง
- [ ] `vercel.json` หรือ `netlify.toml` ตั้งค่าถูกต้อง (ถ้าใช้)
- [ ] `.gitignore` ตั้งค่าถูกต้อง

### 5. Security
- [ ] ไม่มี sensitive data ใน code
- [ ] API Key ถูกเก็บใน Environment Variables เท่านั้น
- [ ] `.env` files ไม่ถูก commit ลง Git

### 6. Performance
- [ ] Build size ไม่ใหญ่เกินไป
- [ ] Images/assets ถูก optimize แล้ว
- [ ] Code splitting ทำงานได้ดี

## 🚀 Deployment Steps

### สำหรับ Vercel:
- [ ] Import repository บน Vercel
- [ ] ตั้งค่า Environment Variable `GEMINI_API_KEY`
- [ ] Deploy และตรวจสอบ URL
- [ ] ทดสอบการทำงานบน Production

### สำหรับ Netlify:
- [ ] Import repository บน Netlify
- [ ] ตั้งค่า Build command: `npm run build`
- [ ] ตั้งค่า Publish directory: `dist`
- [ ] ตั้งค่า Environment Variable `GEMINI_API_KEY`
- [ ] Deploy และตรวจสอบ URL
- [ ] ทดสอบการทำงานบน Production

### สำหรับ GitHub Pages:
- [ ] Push code ไป GitHub
- [ ] เพิ่ม Secret `GEMINI_API_KEY` ใน GitHub Actions
- [ ] เปิดใช้งาน GitHub Pages
- [ ] รอให้ GitHub Actions build เสร็จ
- [ ] ทดสอบการทำงานบน Production

## 🧪 Post-Deployment Testing

- [ ] หน้าเว็บโหลดได้
- [ ] ไม่มี console errors
- [ ] OCR ทำงานได้ (อัปโหลดไฟล์ทดสอบ)
- [ ] API calls ทำงานได้
- [ ] UI แสดงผลถูกต้อง
- [ ] Responsive design ทำงานได้บน mobile
- [ ] Performance ดี (ไม่ช้าเกินไป)

## 🔍 Monitoring

- [ ] ตั้งค่า error tracking (ถ้ามี)
- [ ] ตรวจสอบ logs ใน hosting platform
- [ ] ตรวจสอบ API usage ใน Google AI Studio
- [ ] ตรวจสอบ performance metrics

## 📝 Documentation

- [ ] README.md อัปเดตแล้ว
- [ ] DEPLOYMENT.md มีคำแนะนำครบถ้วน
- [ ] Environment variables มีการ document

---

## ⚠️ Common Issues

### Build Fails
- ตรวจสอบ Node.js version (ต้อง 18+)
- ตรวจสอบ `package.json` dependencies
- ตรวจสอบ error logs

### API Key Not Working
- ตรวจสอบว่า Environment Variable ตั้งค่าถูกต้อง
- ตรวจสอบว่า API Key ยังใช้งานได้
- ตรวจสอบ Console ใน Browser

### Page Not Loading
- ตรวจสอบว่า build เสร็จสมบูรณ์
- ตรวจสอบว่า root directory ตั้งค่าถูกต้อง
- ตรวจสอบว่า `index.html` อยู่ใน root

---

**เมื่อ checklist ทั้งหมดเสร็จแล้ว = พร้อม Production! 🎉**



