# 🚀 البدء السريع - 5 دقائق فقط!

## الخطوات الأساسية:

### 1️⃣ إنشاء مشروع Supabase
- اذهب إلى: https://supabase.com
- سجل دخول أو أنشئ حساب
- اضغط "New Project"
- اختر اسم + كلمة سر + منطقة
- انتظر دقيقتين ⏱️

### 2️⃣ احصل على المفاتيح
- في Supabase: **Settings** ⚙️ → **API**
- انسخ:
  - Project URL
  - anon/public key

### 3️⃣ أضف المفاتيح للمشروع
- افتح ملف `.env.local`
- الصق المفاتيح:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 4️⃣ شغّل السكريبت
- في Supabase: **SQL Editor**
- انسخ محتوى `scripts/001_create_parking_tables.sql`
- الصقه في المحرر
- اضغط **Run** 🚀

### 5️⃣ شغّل المشروع
```bash
pnpm dev
```

### ✅ افتح المتصفح!
http://localhost:3000

---

## 🎉 تمّ بنجاح!
يجب أن تشاهد:
- ✅ 26 وحدة موقف في الخريطة
- ✅ البيانات الحقيقية من Supabase
- ✅ التوصيات تعمل
- ✅ لوحة التحكم تعرض الرسوم البيانية

---

## ❓ مشكلة؟
راجع: [DATABASE_SETUP.md](./DATABASE_SETUP.md) للتفاصيل الكاملة
