# 🚀 دليل نشر مشروع مواقف المسجد النبوي

## الخيار 1: Vercel (الأسهل والموصى به)

### الخطوات:

1. **إنشاء حساب Vercel:**
   - اذهب إلى [vercel.com](https://vercel.com) وسجل الدخول باستخدام GitHub

2. **رفع المشروع على GitHub:**
   ```bash
   # إذا لم يكن لديك remote
   git remote add origin https://github.com/USERNAME/prophet-mosque-parking.git
   git push -u origin main
   ```

3. **نشر المشروع من Terminal:**
   ```bash
   npx vercel
   ```
   أو اربط المشروع من لوحة تحكم Vercel

4. **إضافة متغيرات البيئة في Vercel:**
   - اذهب إلى Settings > Environment Variables
   - أضف:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## الخيار 2: Netlify

1. **إنشاء حساب Netlify:**
   - اذهب إلى [netlify.com](https://netlify.com)

2. **النشر:**
   ```bash
   npx netlify-cli deploy --prod
   ```

3. **أضف متغيرات البيئة من لوحة التحكم**

---

## الخيار 3: Railway

1. **إنشاء حساب Railway:**
   - اذهب إلى [railway.app](https://railway.app)

2. **ربط GitHub repo**

3. **إضافة متغيرات البيئة**

---

## ⚙️ متغيرات البيئة المطلوبة

| المتغير | الوصف |
|---------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | مفتاح Supabase العام |

### كيفية الحصول على متغيرات Supabase:
1. اذهب إلى [supabase.com/dashboard](https://supabase.com/dashboard)
2. اختر مشروعك
3. اذهب إلى Settings > API
4. انسخ:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 🔧 أوامر مفيدة

```bash
# بناء المشروع محلياً
pnpm build

# تشغيل نسخة الإنتاج محلياً
pnpm start

# نشر على Vercel
npx vercel --prod

# نشر معاينة على Vercel
npx vercel
```

---

## ✅ قائمة التحقق قبل النشر

- [ ] تم إعداد قاعدة بيانات Supabase
- [ ] تم تشغيل scripts SQL لإنشاء الجداول
- [ ] تم إضافة متغيرات البيئة
- [ ] تم اختبار البناء محلياً (`pnpm build`)
- [ ] تم رفع الكود على GitHub

---

## 🌐 بعد النشر

سيكون الموقع متاحاً على:
- Vercel: `https://your-project.vercel.app`
- أو نطاق مخصص إذا قمت بإعداده
