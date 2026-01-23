# 🚀 سكريبتات قاعدة البيانات

هذا المجلد يحتوي على السكريبتات اللازمة لإعداد وتغذية قاعدة البيانات.

---

## 📂 الملفات

### سكريبتات SQL:
1. **`001_create_parking_tables.sql`**
   - إنشاء جميع الجداول
   - تحديد العلاقات والقيود
   - إدراج البيانات الأساسية (26 منطقة انتظار + 5 مداخل)

2. **`002_add_sample_data.sql`**
   - إضافة بيانات تجريبية بسيطة
   - تحديث معدلات الإشغال
   - إضافة إشعارات توضيحية

### سكريبتات JavaScript:
3. **`generate-year-data.mjs`** ⭐
   - توليد بيانات تجريبية لعام كامل (76K سجل)
   - أنماط واقعية (موسمية، يومية، وقتية)
   - تحديث جميع الجداول

4. **`analyze-data.mjs`** 📊
   - تحليل شامل للبيانات المولدة
   - إحصائيات مفصلة
   - تقارير حسب الاتجاه والوقت

### سكريبتات TypeScript:
5. **`generate-year-data.ts`**
   - نسخة TypeScript من السكريبت الرئيسي
   - للمرجع والتطوير المستقبلي

---

## 🎯 الاستخدام السريع

### باستخدام npm/pnpm scripts:

```bash
# توليد بيانات عام كامل
pnpm db:generate

# تحليل البيانات الحالية
pnpm db:analyze

# توليد وتحليل معاً
pnpm db:setup
```

### باستخدام node مباشرة:

```bash
# توليد البيانات
node scripts/generate-year-data.mjs

# تحليل البيانات
node scripts/analyze-data.mjs
```

---

## 📊 نتائج التوليد

### البيانات المولدة:
- ✅ **76,154 سجل** في `parking_history`
- ✅ **26 منطقة** محدثة في `parking_areas`
- ✅ **5 إشعارات** في `notifications`
- ✅ **عام كامل** من البيانات (2024-11-11 إلى 2025-11-11)

### الأنماط المُطبّقة:
- 🌍 **حسب الاتجاه**: شمال (عالي), جنوب (متوسط), شرق (منخفض), غرب (متوسط)
- ⏰ **حسب الوقت**: فجر (85%), مغرب (83%), عشاء (81%), ظهر (75%)
- 📅 **حسب الموسم**: رمضان (+80%), حج (+120%), عادي (100%)
- 📆 **حسب اليوم**: جمعة (+50%), خميس (+20%), سبت (+30%)

---

## 🔍 استعلامات SQL مفيدة

### عرض السجلات الأخيرة:
```sql
SELECT 
  pa.unit_code,
  ph.occupancy_percentage,
  ph.recorded_at
FROM parking_history ph
JOIN parking_areas pa ON ph.parking_area_id = pa.id
ORDER BY ph.recorded_at DESC
LIMIT 20;
```

### متوسط الإشغال حسب المنطقة:
```sql
SELECT 
  pa.unit_code,
  pa.direction_ar,
  AVG(ph.occupancy_percentage) as avg_occupancy,
  COUNT(*) as records
FROM parking_history ph
JOIN parking_areas pa ON ph.parking_area_id = pa.id
GROUP BY pa.id, pa.unit_code, pa.direction_ar
ORDER BY avg_occupancy DESC;
```

### أكثر الأوقات ازدحاماً:
```sql
SELECT 
  EXTRACT(HOUR FROM recorded_at) as hour,
  AVG(occupancy_percentage) as avg_occupancy
FROM parking_history
GROUP BY hour
ORDER BY avg_occupancy DESC;
```

---

## 📚 التوثيق الكامل

للمزيد من التفاصيل، راجع:
- 📄 `DATA_GENERATION_README.md` - دليل التوليد الشامل
- 📄 `../TESTING_GUIDE.md` - دليل الاختبار
- 📄 `../SUMMARY.md` - الملخص التنفيذي

---

## ⚙️ الإعدادات

### متغيرات البيئة المطلوبة:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
```

### تعديل معاملات التوليد:
افتح `generate-year-data.mjs` وعدّل:
```javascript
const BATCH_SIZE = 1000          // حجم الدفعة للإدراج
const startDate = '2024-11-11'   // تاريخ البداية
const endDate = '2025-11-11'     // تاريخ النهاية
// ... معاملات أخرى
```

---

## 🐛 استكشاف الأخطاء

### خطأ: "Could not find the table"
```bash
# الحل: قم بتشغيل سكريبت إنشاء الجداول أولاً
# في Supabase SQL Editor، قم بتشغيل:
# scripts/001_create_parking_tables.sql
```

### خطأ: "Connection failed"
```bash
# الحل: تحقق من متغيرات البيئة
cat .env.local
# تأكد من صحة SUPABASE_URL و SUPABASE_ANON_KEY
```

### خطأ: "JavaScript heap out of memory"
```bash
# الحل: قلل حجم BATCH_SIZE
# أو قم بتشغيل السكريبت مع ذاكرة أكبر:
node --max-old-space-size=4096 scripts/generate-year-data.mjs
```

---

## 💡 نصائح

1. **النسخ الاحتياطي**: قبل إعادة التوليد، قم بعمل نسخة احتياطية من البيانات الحالية
2. **الاختبار أولاً**: جرّب على قاعدة بيانات تجريبية أولاً
3. **المراقبة**: راقب استخدام الذاكرة والشبكة أثناء التشغيل
4. **التخصيص**: عدّل الأنماط والمعاملات حسب احتياجاتك

---

## 🔄 التحديثات المستقبلية

### الميزات المخططة:
- [ ] إضافة أحداث خاصة ومناسبات
- [ ] دمج بيانات الطقس
- [ ] تصدير البيانات إلى CSV/JSON
- [ ] واجهة رسومية للتوليد
- [ ] جدولة تلقائية للتحديثات

---

**جميع السكريبتات جاهزة للاستخدام! 🚀**

*آخر تحديث: 11 نوفمبر 2025*
