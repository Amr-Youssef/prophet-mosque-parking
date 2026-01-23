/**
 * سكريبت توليد بيانات تجريبية لعام كامل
 * يقوم بإنشاء بيانات واقعية للإشغال على مدار 365 يوم
 * مع مراعاة الأنماط اليومية والموسمية
 * 
 * الاستخدام: node scripts/generate-year-data.mjs
 */

import { createClient } from '@supabase/supabase-js'

// تكوين Supabase من متغيرات البيئة
const supabaseUrl = 'https://badnvcfrkqflnsmjhewh.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhZG52Y2Zya3FmbG5zbWpoZXdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0OTYxNDUsImV4cCI6MjA3NzA3MjE0NX0.LzP44K6yN_tIMpwAYW9DSNb3cMIfAb1IhMGYcKyMx0I'
const supabase = createClient(supabaseUrl, supabaseKey)

// أنماط الإشغال بناءً على الاتجاه
const OCCUPANCY_PATTERNS = {
  north: { base: 0.85, variance: 0.15 },  // شمال - ازدحام عالي
  south: { base: 0.75, variance: 0.20 },  // جنوب - ازدحام متوسط إلى عالي
  east: { base: 0.35, variance: 0.15 },   // شرق - ازدحام خفيف
  west: { base: 0.60, variance: 0.20 }    // غرب - ازدحام متوسط
}

// أنماط الأوقات المختلفة
const TIME_PATTERNS = {
  fajr: { multiplier: 1.2, hour: 5 },      // الفجر - ازدحام عالي
  dhuhr: { multiplier: 1.0, hour: 12 },    // الظهر - ازدحام متوسط
  asr: { multiplier: 0.8, hour: 15 },      // العصر - ازدحام أقل
  maghrib: { multiplier: 1.3, hour: 18 },  // المغرب - ازدحام عالي جداً
  isha: { multiplier: 1.1, hour: 20 },     // العشاء - ازدحام عالي
  night: { multiplier: 0.4, hour: 2 }      // منتصف الليل - ازدحام منخفض
}

// الأشهر الإسلامية ومواسم الحج والعمرة
const SEASONAL_PATTERNS = {
  ramadan: { month: 9, multiplier: 1.8 },     // رمضان - ازدحام شديد جداً
  hajj: { month: 12, multiplier: 2.2 },       // الحج - ازدحام استثنائي
  rajab: { month: 7, multiplier: 1.3 },       // رجب - زيادة معتدلة
  shaban: { month: 8, multiplier: 1.4 },      // شعبان - زيادة قبل رمضان
  normal: { multiplier: 1.0 }                 // باقي الأشهر
}

// أنماط أيام الأسبوع
const WEEKDAY_PATTERNS = {
  thursday: 1.2,  // الخميس - بداية نهاية الأسبوع
  friday: 1.5,    // الجمعة - صلاة الجمعة
  saturday: 1.3,  // السبت - عطلة
  weekday: 1.0    // أيام الأسبوع العادية
}

/**
 * الحصول على معامل الموسم بناءً على الشهر
 */
function getSeasonalMultiplier(date) {
  const month = date.getMonth() + 1
  
  // تقريب للأشهر الإسلامية (تقويم تقريبي)
  // رمضان 2024: مارس-أبريل (3-4)
  // الحج 2024: يونيو (6)
  if (month === 3 || month === 4) return SEASONAL_PATTERNS.ramadan.multiplier
  if (month === 6) return SEASONAL_PATTERNS.hajj.multiplier
  if (month === 1 || month === 2) return SEASONAL_PATTERNS.rajab.multiplier
  
  return SEASONAL_PATTERNS.normal.multiplier
}

/**
 * الحصول على معامل اليوم في الأسبوع
 */
function getWeekdayMultiplier(date) {
  const day = date.getDay()
  
  if (day === 4) return WEEKDAY_PATTERNS.thursday
  if (day === 5) return WEEKDAY_PATTERNS.friday
  if (day === 6) return WEEKDAY_PATTERNS.saturday
  
  return WEEKDAY_PATTERNS.weekday
}

/**
 * الحصول على معامل الوقت في اليوم
 */
function getTimeMultiplier(hour) {
  if (hour >= 4 && hour < 7) return TIME_PATTERNS.fajr.multiplier
  if (hour >= 11 && hour < 14) return TIME_PATTERNS.dhuhr.multiplier
  if (hour >= 14 && hour < 17) return TIME_PATTERNS.asr.multiplier
  if (hour >= 17 && hour < 20) return TIME_PATTERNS.maghrib.multiplier
  if (hour >= 19 && hour < 23) return TIME_PATTERNS.isha.multiplier
  
  return TIME_PATTERNS.night.multiplier
}

/**
 * توليد عدد المواقف المشغولة بناءً على جميع العوامل
 */
function generateOccupancy(area, date, hour) {
  const pattern = OCCUPANCY_PATTERNS[area.direction] || OCCUPANCY_PATTERNS.west
  
  // العوامل المؤثرة
  const seasonalMultiplier = getSeasonalMultiplier(date)
  const weekdayMultiplier = getWeekdayMultiplier(date)
  const timeMultiplier = getTimeMultiplier(hour)
  
  // إضافة عشوائية لجعل البيانات أكثر واقعية
  const randomFactor = 0.9 + Math.random() * 0.2 // 0.9 إلى 1.1
  
  // حساب نسبة الإشغال الأساسية
  let occupancyRate = pattern.base * seasonalMultiplier * weekdayMultiplier * timeMultiplier * randomFactor
  
  // إضافة تباين عشوائي
  occupancyRate += (Math.random() - 0.5) * pattern.variance
  
  // التأكد من أن النسبة بين 0 و 1
  occupancyRate = Math.max(0.05, Math.min(0.98, occupancyRate))
  
  // حساب عدد المواقف المشغولة
  const totalOccupied = Math.floor(area.total_spaces * occupancyRate)
  
  // توزيع بين مشغول ومحجوز (15-25% من المشغول يكون محجوز)
  const reservedPercentage = 0.15 + Math.random() * 0.1
  const reserved = Math.floor(totalOccupied * reservedPercentage)
  const occupied = totalOccupied - reserved
  
  return { occupied, reserved }
}

/**
 * توليد بيانات لعام كامل
 */
async function generateYearData() {
  console.log('🚀 بدء توليد بيانات تجريبية لعام كامل...\n')
  
  // 1. جلب جميع مناطق الانتظار
  console.log('📊 جلب مناطق الانتظار من قاعدة البيانات...')
  const { data: areas, error: areasError } = await supabase
    .from('parking_areas')
    .select('id, unit_code, direction, total_spaces')
  
  if (areasError || !areas || areas.length === 0) {
    console.error('❌ خطأ في جلب مناطق الانتظار:', areasError)
    return
  }
  
  console.log(`✅ تم جلب ${areas.length} منطقة انتظار\n`)
  
  // 2. حذف البيانات القديمة
  console.log('🗑️  حذف البيانات القديمة من parking_history...')
  const { error: deleteError } = await supabase
    .from('parking_history')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // حذف الكل
  
  if (deleteError) {
    console.error('⚠️  تحذير: لم يتم حذف البيانات القديمة:', deleteError.message)
  } else {
    console.log('✅ تم حذف البيانات القديمة\n')
  }
  
  // 3. توليد البيانات
  console.log('📈 بدء توليد البيانات...')
  
  const startDate = new Date('2024-11-11') // قبل عام من اليوم
  const endDate = new Date('2025-11-11')   // اليوم
  
  let totalRecords = 0
  let batchRecords = []
  const BATCH_SIZE = 1000 // إدراج كل 1000 سجل
  
  // لكل يوم في السنة
  for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
    const currentDate = new Date(date)
    
    // لكل ساعة في اليوم (كل 3 ساعات للتقليل من حجم البيانات)
    for (let hour = 0; hour < 24; hour += 3) {
      const timestamp = new Date(currentDate)
      timestamp.setHours(hour, 0, 0, 0)
      
      // لكل منطقة انتظار
      for (const area of areas) {
        const { occupied, reserved } = generateOccupancy(area, currentDate, hour)
        const occupancyPercentage = ((occupied + reserved) / area.total_spaces) * 100
        
        batchRecords.push({
          parking_area_id: area.id,
          occupied_spaces: occupied,
          reserved_spaces: reserved,
          occupancy_percentage: Math.round(occupancyPercentage * 100) / 100,
          recorded_at: timestamp.toISOString()
        })
        
        totalRecords++
        
        // إدراج الدفعة عند الوصول للحد
        if (batchRecords.length >= BATCH_SIZE) {
          const { error: insertError } = await supabase
            .from('parking_history')
            .insert(batchRecords)
          
          if (insertError) {
            console.error(`❌ خطأ في إدراج السجلات:`, insertError.message)
          } else {
            process.stdout.write(`\r📝 تم إدراج ${totalRecords.toLocaleString()} سجل...`)
          }
          
          batchRecords = []
        }
      }
    }
  }
  
  // إدراج الدفعة الأخيرة
  if (batchRecords.length > 0) {
    const { error: insertError } = await supabase
      .from('parking_history')
      .insert(batchRecords)
    
    if (insertError) {
      console.error(`❌ خطأ في إدراج السجلات الأخيرة:`, insertError.message)
    }
  }
  
  console.log(`\n\n✅ اكتمل! تم توليد ${totalRecords.toLocaleString()} سجل`)
  
  // 4. تحديث البيانات الحالية في parking_areas
  console.log('\n📊 تحديث البيانات الحالية في parking_areas...')
  
  const now = new Date()
  const currentHour = now.getHours()
  
  for (const area of areas) {
    const { occupied, reserved } = generateOccupancy(area, now, currentHour)
    
    const { error: updateError } = await supabase
      .from('parking_areas')
      .update({
        occupied_spaces: occupied,
        reserved_spaces: reserved
      })
      .eq('id', area.id)
    
    if (updateError) {
      console.error(`❌ خطأ في تحديث ${area.unit_code}:`, updateError.message)
    }
  }
  
  console.log('✅ تم تحديث جميع مناطق الانتظار\n')
  
  // 5. إضافة بعض الإشعارات التجريبية
  console.log('🔔 إضافة إشعارات تجريبية...')
  
  // حذف الإشعارات القديمة أولاً
  await supabase
    .from('notifications')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')
  
  const notifications = [
    {
      title_ar: 'ازدحام شديد في المواقف الشمالية',
      title_en: 'Heavy Traffic in Northern Areas',
      message_ar: 'المواقف الشمالية تشهد ازدحاماً كثيفاً، يُنصح باستخدام المواقف الشرقية',
      message_en: 'Northern parking areas are heavily congested, eastern areas recommended',
      type: 'alert',
      is_read: false
    },
    {
      title_ar: 'مواقف متاحة في الجهة الشرقية',
      title_en: 'Available Spaces in Eastern Area',
      message_ar: 'المواقف الشرقية (A12, B12, A13, B13) متاحة بكثرة',
      message_en: 'Eastern parking areas (A12, B12, A13, B13) have plenty of spaces',
      type: 'info',
      is_read: false
    },
    {
      title_ar: 'وقت الذروة',
      title_en: 'Peak Hours',
      message_ar: 'أوقات الصلوات تشهد ازدحاماً عالياً، يُفضل الوصول مبكراً',
      message_en: 'Prayer times experience high traffic, early arrival recommended',
      type: 'warning',
      is_read: true
    },
    {
      title_ar: 'موسم رمضان',
      title_en: 'Ramadan Season',
      message_ar: 'خلال شهر رمضان المبارك، تزداد الزحمة بشكل كبير خاصة في أوقات الإفطار والتراويح',
      message_en: 'During Ramadan, traffic increases significantly especially during Iftar and Taraweeh',
      type: 'info',
      is_read: false
    },
    {
      title_ar: 'موسم الحج',
      title_en: 'Hajj Season',
      message_ar: 'موسم الحج يشهد ازدحاماً استثنائياً، يرجى التخطيط المسبق والوصول مبكراً',
      message_en: 'Hajj season experiences exceptional traffic, please plan ahead and arrive early',
      type: 'alert',
      is_read: false
    }
  ]
  
  const { error: notifError } = await supabase
    .from('notifications')
    .insert(notifications)
  
  if (notifError) {
    console.error('⚠️  تحذير: لم يتم إضافة الإشعارات:', notifError.message)
  } else {
    console.log(`✅ تم إضافة ${notifications.length} إشعار\n`)
  }
  
  // 6. إحصائيات نهائية
  console.log('📊 إحصائيات البيانات المولدة:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`📅 الفترة الزمنية: ${startDate.toLocaleDateString('ar-SA')} - ${endDate.toLocaleDateString('ar-SA')}`)
  console.log(`📍 عدد مناطق الانتظار: ${areas.length}`)
  console.log(`⏰ قراءات يومية: ${24 / 3} قراءة/يوم (كل 3 ساعات)`)
  console.log(`📝 إجمالي السجلات: ${totalRecords.toLocaleString()}`)
  console.log(`💾 حجم البيانات التقريبي: ~${Math.round(totalRecords * 0.2 / 1024)} MB`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  // 7. إحصائيات إضافية من قاعدة البيانات
  console.log('📈 تحليل البيانات المولدة:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  // أعلى معدل إشغال
  const { data: maxOccupancy } = await supabase
    .from('parking_history')
    .select('occupancy_percentage, recorded_at, parking_area_id')
    .order('occupancy_percentage', { ascending: false })
    .limit(1)
    .single()
  
  if (maxOccupancy) {
    console.log(`📊 أعلى معدل إشغال: ${maxOccupancy.occupancy_percentage.toFixed(2)}%`)
  }
  
  // أقل معدل إشغال
  const { data: minOccupancy } = await supabase
    .from('parking_history')
    .select('occupancy_percentage, recorded_at, parking_area_id')
    .order('occupancy_percentage', { ascending: true })
    .limit(1)
    .single()
  
  if (minOccupancy) {
    console.log(`📊 أقل معدل إشغال: ${minOccupancy.occupancy_percentage.toFixed(2)}%`)
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  console.log('🎉 تم الانتهاء بنجاح! يمكنك الآن تجربة الخوارزميات على بيانات واقعية')
  console.log('\n💡 نصائح:')
  console.log('   • تحقق من صفحة الإحصائيات /stats لرؤية الرسوم البيانية')
  console.log('   • جرّب صفحة التوصيات /recommendations لاختبار الخوارزميات')
  console.log('   • راجع لوحة التحكم /admin للتحليلات الشاملة\n')
}

// تشغيل السكريبت
generateYearData().catch(console.error)
