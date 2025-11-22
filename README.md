<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1aXuAnfclpnYh2EHDH5sDfR55PJORU-IN

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Production

โปรเจกต์นี้พร้อมสำหรับการ deploy ขึ้น Production แล้ว! 

### 🚀 Quick Start

**วิธีที่ง่ายที่สุด - Vercel:**
1. Push code ไป GitHub
2. ไปที่ [Vercel](https://vercel.com) และ import repository
3. เพิ่ม Environment Variable: `GEMINI_API_KEY`
4. Deploy! 🎉

### 📚 คู่มือการ Deploy แบบละเอียด

ดูคู่มือการ deploy แบบละเอียดได้ที่ [DEPLOYMENT.md](./DEPLOYMENT.md)

คู่มือครอบคลุม:
- ✅ Deploy บน Vercel (แนะนำ)
- ✅ Deploy บน Netlify
- ✅ Deploy บน GitHub Pages
- ✅ Build แบบ Manual
- ✅ Troubleshooting
- ✅ Security Best Practices

### ⚙️ Environment Variables

สำหรับ Production คุณต้องตั้งค่า Environment Variable:

**ชื่อ:** `GEMINI_API_KEY`  
**ค่า:** API Key จาก [Google AI Studio](https://aistudio.google.com/apikey)

### 📋 Platforms ที่รองรับ

- ✅ **Vercel** - แนะนำ (ง่ายและเร็วที่สุด)
- ✅ **Netlify** - ดีสำหรับ static sites
- ✅ **GitHub Pages** - ฟรีสำหรับ public repos
- ✅ **Manual Deployment** - upload `dist/` folder ไปยัง hosting service ใดก็ได้
