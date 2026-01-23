/**
 * سكريبت تحليل البيانات التجريبية
 * يقوم بعرض إحصائيات مفصلة عن البيانات المولدة
 * 
 * الاستخدام: node scripts/analyze-data.mjs
 */

import { createClient } from '@supabase/supabase-js'

// تكوين Supabase
const supabaseUrl = 'https://badnvcfrkqflnsmjhewh.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhZG52Y2Zya3FmbG5zbWpoZXdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0OTYxNDUsImV4cCI6MjA3NzA3MjE0NX0.LzP44K6yN_tIMpwAYW9DSNb3cMIfAb1IhMGYcKyMx0I'
const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * تحليل البيانات
 */
async function analyzeData() {
  console.log('📊 تحليل البيانات التجريبية\n')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  // 1. إحصائيات عامة
  console.log('📈 إحصائيات عامة:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const { count: totalRecords } = await supabase
    .from('parking_history')
    .select('*', { count: 'exact', head: true })
  
  console.log(`📝 إجمالي السجلات: ${totalRecords?.toLocaleString()}`)
  
  const { data: dateRange } = await supabase
    .from('parking_history')
    .select('recorded_at')
    .order('recorded_at', { ascending: true })
    .limit(1)
    .single()
  
  const { data: dateRangeEnd } = await supabase
    .from('parking_history')
    .select('recorded_at')
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single()
  
  if (dateRange && dateRangeEnd) {
    const start = new Date(dateRange.recorded_at)
    const end = new Date(dateRangeEnd.recorded_at)
    const days = Math.round((end - start) / (1000 * 60 * 60 * 24))
    console.log(`📅 الفترة الزمنية: ${start.toLocaleDateString('ar-SA')} - ${end.toLocaleDateString('ar-SA')} (${days} يوم)`)
  }
  
  const { data: areas } = await supabase
    .from('parking_areas')
    .select('id')
  
  console.log(`📍 عدد مناطق الانتظار: ${areas?.length}`)
  console.log()
  
  // 2. معدلات الإشغال
  console.log('📊 معدلات الإشغال:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const { data: stats } = await supabase
    .from('parking_history')
    .select('occupancy_percentage')
  
  if (stats && stats.length > 0) {
    const percentages = stats.map(s => s.occupancy_percentage)
    const avg = percentages.reduce((a, b) => a + b, 0) / percentages.length
    const max = Math.max(...percentages)
    const min = Math.min(...percentages)
    
    console.log(`📊 أعلى معدل إشغال: ${max.toFixed(2)}%`)
    console.log(`📊 أقل معدل إشغال: ${min.toFixed(2)}%`)
    console.log(`📊 متوسط الإشغال: ${avg.toFixed(2)}%`)
    
    // توزيع الإشغال
    const veryLow = percentages.filter(p => p < 30).length
    const low = percentages.filter(p => p >= 30 && p < 50).length
    const medium = percentages.filter(p => p >= 50 && p < 70).length
    const high = percentages.filter(p => p >= 70 && p < 90).length
    const veryHigh = percentages.filter(p => p >= 90).length
    
    console.log('\n📈 توزيع الإشغال:')
    console.log(`   🟢 منخفض جداً (< 30%): ${veryLow.toLocaleString()} سجل (${(veryLow/stats.length*100).toFixed(1)}%)`)
    console.log(`   🟢 منخفض (30-50%): ${low.toLocaleString()} سجل (${(low/stats.length*100).toFixed(1)}%)`)
    console.log(`   🟡 متوسط (50-70%): ${medium.toLocaleString()} سجل (${(medium/stats.length*100).toFixed(1)}%)`)
    console.log(`   🟠 عالي (70-90%): ${high.toLocaleString()} سجل (${(high/stats.length*100).toFixed(1)}%)`)
    console.log(`   🔴 عالي جداً (≥ 90%): ${veryHigh.toLocaleString()} سجل (${(veryHigh/stats.length*100).toFixed(1)}%)`)
  }
  console.log()
  
  // 3. تحليل حسب الاتجاه
  console.log('🧭 تحليل حسب الاتجاه الجغرافي:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const directions = ['north', 'south', 'east', 'west']
  const directionNames = {
    north: 'الشمال 🧭',
    south: 'الجنوب 🧭',
    east: 'الشرق 🧭',
    west: 'الغرب 🧭'
  }
  
  for (const direction of directions) {
    const { data: directionAreas } = await supabase
      .from('parking_areas')
      .select('id')
      .eq('direction', direction)
    
    if (directionAreas && directionAreas.length > 0) {
      const areaIds = directionAreas.map(a => a.id)
      
      const { data: directionStats } = await supabase
        .from('parking_history')
        .select('occupancy_percentage')
        .in('parking_area_id', areaIds)
      
      if (directionStats && directionStats.length > 0) {
        const percentages = directionStats.map(s => s.occupancy_percentage)
        const avg = percentages.reduce((a, b) => a + b, 0) / percentages.length
        const max = Math.max(...percentages)
        const min = Math.min(...percentages)
        
        console.log(`\n${directionNames[direction]}`)
        console.log(`   • متوسط الإشغال: ${avg.toFixed(2)}%`)
        console.log(`   • أعلى إشغال: ${max.toFixed(2)}%`)
        console.log(`   • أقل إشغال: ${min.toFixed(2)}%`)
        console.log(`   • عدد السجلات: ${directionStats.length.toLocaleString()}`)
      }
    }
  }
  console.log()
  
  // 4. أعلى 5 مناطق ازدحاماً
  console.log('🔝 أعلى 5 مناطق ازدحاماً (متوسط):')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const { data: allAreas } = await supabase
    .from('parking_areas')
    .select('id, unit_code, direction, direction_ar')
  
  if (allAreas) {
    const areaAverages = []
    
    for (const area of allAreas) {
      const { data: areaStats } = await supabase
        .from('parking_history')
        .select('occupancy_percentage')
        .eq('parking_area_id', area.id)
      
      if (areaStats && areaStats.length > 0) {
        const avg = areaStats.reduce((sum, s) => sum + s.occupancy_percentage, 0) / areaStats.length
        areaAverages.push({
          unit_code: area.unit_code,
          direction_ar: area.direction_ar,
          average: avg
        })
      }
    }
    
    areaAverages.sort((a, b) => b.average - a.average)
    
    for (let i = 0; i < Math.min(5, areaAverages.length); i++) {
      const area = areaAverages[i]
      console.log(`${i + 1}. ${area.unit_code} (${area.direction_ar}): ${area.average.toFixed(2)}%`)
    }
  }
  console.log()
  
  // 5. أقل 5 مناطق ازدحاماً
  console.log('🎯 أقل 5 مناطق ازدحاماً (متوسط):')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  if (allAreas) {
    const areaAverages = []
    
    for (const area of allAreas) {
      const { data: areaStats } = await supabase
        .from('parking_history')
        .select('occupancy_percentage')
        .eq('parking_area_id', area.id)
      
      if (areaStats && areaStats.length > 0) {
        const avg = areaStats.reduce((sum, s) => sum + s.occupancy_percentage, 0) / areaStats.length
        areaAverages.push({
          unit_code: area.unit_code,
          direction_ar: area.direction_ar,
          average: avg
        })
      }
    }
    
    areaAverages.sort((a, b) => a.average - b.average)
    
    for (let i = 0; i < Math.min(5, areaAverages.length); i++) {
      const area = areaAverages[i]
      console.log(`${i + 1}. ${area.unit_code} (${area.direction_ar}): ${area.average.toFixed(2)}%`)
    }
  }
  console.log()
  
  // 6. تحليل حسب الوقت (نموذج)
  console.log('⏰ تحليل أوقات الذروة (عينة من آخر أسبوع):')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  
  const { data: recentData } = await supabase
    .from('parking_history')
    .select('occupancy_percentage, recorded_at')
    .gte('recorded_at', sevenDaysAgo.toISOString())
  
  if (recentData && recentData.length > 0) {
    const hourlyStats = {}
    
    for (const record of recentData) {
      const hour = new Date(record.recorded_at).getHours()
      if (!hourlyStats[hour]) {
        hourlyStats[hour] = []
      }
      hourlyStats[hour].push(record.occupancy_percentage)
    }
    
    const hourlyAverages = Object.entries(hourlyStats)
      .map(([hour, percentages]) => ({
        hour: parseInt(hour),
        average: percentages.reduce((a, b) => a + b, 0) / percentages.length
      }))
      .sort((a, b) => b.average - a.average)
    
    console.log('\nأكثر الساعات ازدحاماً:')
    for (let i = 0; i < Math.min(5, hourlyAverages.length); i++) {
      const { hour, average } = hourlyAverages[i]
      const timeLabel = `${hour.toString().padStart(2, '0')}:00`
      let period = ''
      
      if (hour >= 4 && hour < 7) period = '(الفجر 🌅)'
      else if (hour >= 11 && hour < 14) period = '(الظهر ☀️)'
      else if (hour >= 17 && hour < 20) period = '(المغرب 🌆)'
      else if (hour >= 19 && hour < 23) period = '(العشاء 🌙)'
      
      console.log(`   ${i + 1}. ${timeLabel} ${period}: ${average.toFixed(2)}%`)
    }
  }
  console.log()
  
  // 7. معلومات الإشعارات
  console.log('🔔 الإشعارات:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const { data: notifications } = await supabase
    .from('notifications')
    .select('title_ar, type, is_read, created_at')
    .order('created_at', { ascending: false })
    .limit(5)
  
  if (notifications && notifications.length > 0) {
    for (const notif of notifications) {
      const typeIcon = notif.type === 'alert' ? '🚨' : notif.type === 'warning' ? '⚠️' : 'ℹ️'
      const readStatus = notif.is_read ? '✅' : '🆕'
      console.log(`${readStatus} ${typeIcon} ${notif.title_ar}`)
    }
  }
  console.log()
  
  // 8. الحالة الحالية
  console.log('🔄 الحالة الحالية للمواقف:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  
  const { data: currentAreas } = await supabase
    .from('parking_areas')
    .select('unit_code, direction_ar, total_spaces, occupied_spaces, reserved_spaces')
    .order('unit_code')
  
  if (currentAreas) {
    let totalSpaces = 0
    let totalOccupied = 0
    let totalReserved = 0
    
    for (const area of currentAreas) {
      totalSpaces += area.total_spaces
      totalOccupied += area.occupied_spaces
      totalReserved += area.reserved_spaces
    }
    
    const totalAvailable = totalSpaces - totalOccupied - totalReserved
    const occupancyRate = ((totalOccupied + totalReserved) / totalSpaces * 100).toFixed(2)
    
    console.log(`📊 إجمالي المواقف: ${totalSpaces.toLocaleString()}`)
    console.log(`🚗 مشغول: ${totalOccupied.toLocaleString()} (${(totalOccupied/totalSpaces*100).toFixed(2)}%)`)
    console.log(`📝 محجوز: ${totalReserved.toLocaleString()} (${(totalReserved/totalSpaces*100).toFixed(2)}%)`)
    console.log(`✅ متاح: ${totalAvailable.toLocaleString()} (${(totalAvailable/totalSpaces*100).toFixed(2)}%)`)
    console.log(`📈 معدل الإشغال الكلي: ${occupancyRate}%`)
  }
  console.log()
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log('✅ انتهى التحليل!\n')
}

// تشغيل السكريبت
analyzeData().catch(console.error)
