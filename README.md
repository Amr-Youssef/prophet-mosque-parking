# 🕌 نظام إدارة مواقف المسجد النبوي
## Prophet Mosque Parking Management System

نظام ذكي ومتكامل لإدارة ومراقبة مواقف السيارات حول المسجد النبوي الشريف بالمدينة المنورة، يوفر معلومات فورية عن توفر المواقف وتوصيات ذكية للزوار.

---

## ✨ المميزات الرئيسية

### 🗺️ خريطة تفاعلية
- **26 وحدة موقف** موزعة على مستويين (A & B)
- **150 موقف لكل وحدة** (إجمالي 3,900 موقف)
- **4 اتجاهات جغرافية**: شمال، جنوب، شرق، غرب
- **5 مداخل رئيسية** حول المسجد
- عرض تفاصيل كل موقف بالضغط عليه

### 🎯 توصيات ذكية
- تحليل ديناميكي بناءً على:
  - موقع المستخدم الحالي
  - المسافة إلى كل موقف
  - نسبة الإشغال الحالية + المحجوزة
  - الوقت المتوقع للوصول
- حساب احتمالية إيجاد موقف متاح
- ترتيب المواقف حسب الأفضلية

### 📊 لوحة التحكم الإدارية
- **إحصائيات فورية**:
  - إجمالي المواقف المتاحة
  - نسبة الإشغال الكلية
  - المواقف المحجوزة
  - تنبيهات الإشغال العالي (>95%)
- **رسوم بيانية تفاعلية**:
  - مخطط عمودي للحالة الحالية
  - مخطط دائري لتوزيع الإشغال
  - مخططات خطية للاتجاهات اليومية والأسبوعية
- **جدول تفصيلي** لجميع المواقف

### 📱 تفاصيل كل موقف
- الحالة الحالية (متاح / متوسط / ممتلئ)
- عدد المواقف المتاحة والمحجوزة
- مخطط تاريخي للإشغال (آخر 12 ساعة)
- توقعات زمنية واحتمالية إيجاد موقف
- نصائح ذكية بناءً على الحالة الحالية

### 📢 نظام إشعارات
- تنبيهات فورية للحالات الطارئة
- إشعارات الإشغال العالي
- رسائل معلوماتية للزوار

---

## 🛠️ التقنيات المستخدمة

### Frontend
- **Next.js 16** (React Framework)
- **TypeScript** (Type Safety)
- **Tailwind CSS** (Styling)
- **shadcn/ui** (UI Components)
- **Recharts** (Data Visualization)
- **Lucide Icons** (Icons)

### Backend & Database
- **Supabase** (PostgreSQL + Real-time + Auth)
- **PostGIS** (Geographic Queries)
- **SQL Functions & Triggers** (Business Logic)

### Infrastructure
- **Vercel** (Deployment - اختياري)
- **pnpm** (Package Manager)

---

## 📋 متطلبات التشغيل

- **Node.js** 18.17 أو أحدث
- **pnpm** 9.0 أو أحدث
- حساب **Supabase** (مجاني)

---

## 🚀 التثبيت والتشغيل

### 1. نسخ المشروع
```bash
git clone [repository-url]
cd prophet-mosque-parking
```

### 2. تثبيت الحزم
```bash
pnpm install
```

### 3. إعداد قاعدة البيانات
اتبع التعليمات التفصيلية في ملف [DATABASE_SETUP.md](./DATABASE_SETUP.md)

الخلاصة:
1. إنشاء مشروع Supabase جديد
2. نسخ URL و API Key
3. إضافتهم إلى `.env.local`
4. تشغيل سكريبت `scripts/001_create_parking_tables.sql` في Supabase

### 4. تشغيل المشروع
```bash
# وضع التطوير
pnpm dev

# بناء للإنتاج
pnpm build

# تشغيل نسخة الإنتاج
pnpm start
```

افتح المتصفح على: **http://localhost:3000**

---

## 📁 هيكل المشروع

```
prophet-mosque-parking/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # الصفحة الرئيسية (الخريطة)
│   ├── admin/                   # لوحة التحكم الإدارية
│   ├── recommendations/         # صفحة التوصيات
│   ├── parking/[id]/           # صفحة تفاصيل الموقف
│   ├── notifications/          # صفحة الإشعارات
│   └── settings/               # صفحة الإعدادات
│
├── components/                   # مكونات React
│   ├── parking-map-client.tsx   # الخريطة التفاعلية
│   ├── parking-area-card.tsx    # بطاقة الموقف
│   ├── parking-details-*.tsx    # تفاصيل الموقف
│   ├── recommendations-*.tsx    # التوصيات
│   ├── admin-dashboard-*.tsx    # لوحة التحكم
│   └── ui/                      # مكونات UI من shadcn
│
├── lib/                          # Utilities & Types
│   ├── types.ts                 # أنواع TypeScript + دوال مساعدة
│   └── supabase/                # إعدادات Supabase
│       ├── client.ts            # Client-side
│       └── server.ts            # Server-side
│
├── scripts/                      # SQL Scripts
│   └── 001_create_parking_tables.sql  # سكريبت قاعدة البيانات
│
├── public/                       # ملفات ثابتة
└── styles/                       # ملفات CSS
```

---

## 🗄️ مخطط قاعدة البيانات

### الجداول الرئيسية

#### `parking_areas` (وحدات المواقف)
- **26 صف**: A1-A13, B1-B13
- الحقول الرئيسية:
  - `unit_code`: رمز الوحدة (A1, B7، إلخ)
  - `level`: المستوى (A أو B)
  - `direction`: الاتجاه (north, south, east, west)
  - `total_spaces`: إجمالي المواقف (150)
  - `occupied_spaces`: المواقف المشغولة
  - `reserved_spaces`: المواقف المحجوزة
  - `latitude`, `longitude`: الإحداثيات

#### `parking_slots` (مواقف فردية)
- **3,900 صف**: 150 موقف × 26 وحدة
- الحقول: رقم الموقف، الحالة، معلومات الحساس

#### `entrances` (المداخل)
- **5 مداخل** رئيسية
- أسماء بالعربية والإنجليزية
- إحداثيات جغرافية

#### جداول إضافية
- `parking_history`: سجل تاريخي للإشغال
- `parking_reservations`: الحجوزات
- `parking_slot_events`: أحداث المواقف
- `notifications`: الإشعارات
- `user_settings`: إعدادات المستخدم

---

## 🧮 الدوال المساعدة الرئيسية

### `getLoadPercentage(area)`
حساب نسبة الحمل الكلية (المشغول + المحجوز):
```typescript
loadPercentage = (occupied + reserved) / total * 100
```

### `getAvailableSpaces(area)`
حساب المواقف المتاحة الفعلية:
```typescript
available = total - occupied - reserved
```

### `getOccupancyColor(percentage)`
تحديد لون الحالة:
- أخضر: < 70%
- أصفر: 70-90%
- أحمر: > 90%

---

## 🎨 نظام الألوان والحالات

| الحالة | النطاق | اللون | الوصف |
|--------|---------|-------|--------|
| **متاح** | < 70% | 🟢 أخضر | مواقف متوفرة بكثرة |
| **متوسط** | 70-90% | 🟡 أصفر | ازدحام متوسط |
| **ممتلئ** | > 90% | 🔴 أحمر | شبه ممتلئ |

---

## 📊 معادلات التوصيات الذكية

### حساب احتمالية إيجاد موقف
```typescript
probability = 105 - loadPercentage + (available / total * 25)
```

### حساب الوقت المتوقع
```typescript
estimatedTime = distance * 10 + bufferTime
// bufferTime بناءً على نسبة الإشغال
```

### حساب نقاط التوصية
```typescript
score = (distance * 0.35) + (loadPercentage * 0.45) + (time * 0.2)
// ترتيب تصاعدي (أقل نقاط = أفضل توصية)
```

---

## 🔐 الأمان

- ✅ متغيرات البيئة محمية في `.env.local`
- ✅ ملف `.gitignore` يمنع رفع المفاتيح
- ⚠️ **مهم**: فعّل Row Level Security (RLS) في Supabase للإنتاج
- ⚠️ أضف سياسات الوصول المناسبة لكل جدول

---

## 🚀 النشر (Deployment)

### Vercel (موصى به)
1. ادفع الكود إلى GitHub
2. استورد المشروع في Vercel
3. أضف متغيرات البيئة
4. انشر!

### خيارات أخرى
- Netlify
- Railway
- Docker + VPS

---

## 🧪 الاختبار

```bash
# فحص الأخطاء
pnpm lint

# بناء المشروع
pnpm build
```

---

## 📈 خطط مستقبلية

- [ ] تطبيق موبايل (React Native)
- [ ] إشعارات Push
- [ ] حجز مواقف مسبق
- [ ] تكامل مع أنظمة الدفع
- [ ] خرائط Google/Apple Maps
- [ ] دعم متعدد اللغات (إنجليزي، أوردو، إلخ)
- [ ] نظام إدارة مستخدمين كامل
- [ ] تقارير وتحليلات متقدمة
- [ ] API عامة للمطورين

---

## 🤝 المساهمة

المساهمات مرحب بها! يرجى:
1. Fork المشروع
2. إنشاء فرع للميزة الجديدة
3. Commit التغييرات
4. Push إلى الفرع
5. فتح Pull Request

---

## 📝 الترخيص

هذا المشروع مرخص تحت [MIT License](LICENSE)

---

## 📞 التواصل والدعم

لأي استفسارات أو مشاكل:
- افتح Issue على GitHub
- راجع [DATABASE_SETUP.md](./DATABASE_SETUP.md) للمساعدة في الإعداد

---

## 🙏 شكر وتقدير

- **Next.js Team** - إطار العمل الرائع
- **Supabase Team** - قاعدة بيانات سحابية ممتازة
- **shadcn/ui** - مكونات UI جميلة
- **Vercel** - استضافة سريعة وموثوقة

---

**صُنع بـ ❤️ لخدمة زوار المسجد النبوي الشريف**

🕌 **اللهم تقبل منا واجعله في ميزان حسناتنا**
