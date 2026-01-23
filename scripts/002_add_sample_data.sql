-- تحديث بيانات تجريبية واقعية لعرض مختلف الحالات

-- مواقف جنوبية (قرب الفنادق - ازدحام متوسط إلى عالي)
UPDATE parking_areas SET occupied_spaces = 85, reserved_spaces = 25 WHERE unit_code = 'A1';
UPDATE parking_areas SET occupied_spaces = 120, reserved_spaces = 20 WHERE unit_code = 'B1';
UPDATE parking_areas SET occupied_spaces = 95, reserved_spaces = 30 WHERE unit_code = 'A2';
UPDATE parking_areas SET occupied_spaces = 110, reserved_spaces = 15 WHERE unit_code = 'B2';

-- مواقف غربية (شارع عمر بن الخطاب - ازدحام متوسط)
UPDATE parking_areas SET occupied_spaces = 60, reserved_spaces = 20 WHERE unit_code = 'A5';
UPDATE parking_areas SET occupied_spaces = 75, reserved_spaces = 25 WHERE unit_code = 'B5';
UPDATE parking_areas SET occupied_spaces = 55, reserved_spaces = 15 WHERE unit_code = 'A6';
UPDATE parking_areas SET occupied_spaces = 80, reserved_spaces = 20 WHERE unit_code = 'B6';

-- مواقف شمالية (شارع سلطانة - ازدحام عالي جداً)
UPDATE parking_areas SET occupied_spaces = 135, reserved_spaces = 10 WHERE unit_code = 'A8';
UPDATE parking_areas SET occupied_spaces = 140, reserved_spaces = 8 WHERE unit_code = 'B8';
UPDATE parking_areas SET occupied_spaces = 130, reserved_spaces = 15 WHERE unit_code = 'A9';
UPDATE parking_areas SET occupied_spaces = 125, reserved_spaces = 20 WHERE unit_code = 'B9';

-- مواقف شرقية (طريق الملك عبد العزيز - ازدحام خفيف)
UPDATE parking_areas SET occupied_spaces = 30, reserved_spaces = 10 WHERE unit_code = 'A12';
UPDATE parking_areas SET occupied_spaces = 45, reserved_spaces = 15 WHERE unit_code = 'B12';
UPDATE parking_areas SET occupied_spaces = 25, reserved_spaces = 5 WHERE unit_code = 'A13';
UPDATE parking_areas SET occupied_spaces = 40, reserved_spaces = 10 WHERE unit_code = 'B13';

-- بعض المواقف المتوسطة
UPDATE parking_areas SET occupied_spaces = 70, reserved_spaces = 20 WHERE unit_code = 'A3';
UPDATE parking_areas SET occupied_spaces = 90, reserved_spaces = 25 WHERE unit_code = 'A10';
UPDATE parking_areas SET occupied_spaces = 100, reserved_spaces = 30 WHERE unit_code = 'B11';

-- إضافة بعض الإشعارات التوضيحية
INSERT INTO notifications (title_ar, title_en, message_ar, message_en, type, parking_area_id)
VALUES 
  ('ازدحام شديد', 'High Traffic', 'موقف B8 شبه ممتلئ، يُنصح بالتوجه للمواقف البديلة', 'Parking B8 is nearly full, alternative parking recommended', 'alert', 
   (SELECT id FROM parking_areas WHERE unit_code = 'B8')),
  
  ('مواقف متاحة', 'Spaces Available', 'المواقف الشرقية (A12, B12, A13) متاحة بكثرة', 'Eastern parking areas have plenty of available spaces', 'info', NULL),
  
  ('تحذير', 'Warning', 'المواقف الشمالية تشهد ازدحاماً كثيفاً، الرجاء استخدام المواقف البديلة', 'Northern parking areas experiencing heavy traffic, please use alternatives', 'warning', NULL);
