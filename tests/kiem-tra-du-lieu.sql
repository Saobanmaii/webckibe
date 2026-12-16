-- Mỗi câu trả về SỐ DÒNG SAI (0 = đúng)
SELECT '1. booked_count = số đơn chưa hủy của khung' AS kiem_tra, COUNT(*) AS so_loi FROM pickup_slots s
  WHERE s.booked_count <> (SELECT COUNT(*) FROM service_orders o WHERE o.slot_id = s.id AND o.status <> 'CANCELLED')
UNION ALL SELECT '2. không khung nào vượt số đơn tối đa', COUNT(*) FROM pickup_slots WHERE booked_count > max_orders OR booked_count < 0
UNION ALL SELECT '3. tổng tiền đơn = tổng các dòng', COUNT(*) FROM service_orders o
  WHERE o.total_amount <> (SELECT COALESCE(SUM(i.line_total),0) FROM order_items i WHERE i.order_id = o.id)
UNION ALL SELECT '4. thành tiền dòng = đơn giá x số lượng', COUNT(*) FROM order_items WHERE line_total <> ROUND(unit_price * quantity)
UNION ALL SELECT '5. đơn nào cũng có ít nhất 1 dòng', COUNT(*) FROM service_orders o WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = o.id)
UNION ALL SELECT '6. mã đơn = DH + id 6 số', COUNT(*) FROM service_orders WHERE code IS NULL OR code <> CONCAT('DH', LPAD(id, 6, '0'))
UNION ALL SELECT '7. trạng thái = dòng lịch sử cuối', COUNT(*) FROM service_orders o
  WHERE o.status <> (SELECT h.status FROM order_histories h WHERE h.order_id = o.id ORDER BY h.id DESC LIMIT 1)
UNION ALL SELECT '8. dòng lịch sử đầu tiên = PENDING', COUNT(*) FROM service_orders o
  WHERE (SELECT h.status FROM order_histories h WHERE h.order_id = o.id ORDER BY h.id LIMIT 1) <> 'PENDING'
UNION ALL SELECT '9. completed_at có khi và chỉ khi COMPLETED', COUNT(*) FROM service_orders
  WHERE (status = 'COMPLETED') <> (completed_at IS NOT NULL)
UNION ALL SELECT '10. mật khẩu đã băm BCrypt', COUNT(*) FROM users WHERE password NOT LIKE '$2%'
UNION ALL SELECT '11. SĐT 10 số bắt đầu 0, không trùng', COUNT(*) FROM users WHERE phone NOT REGEXP '^0[0-9]{9}$'
UNION ALL SELECT '12. khung trùng giờ cùng ngày (từ hôm nay)', COUNT(*) FROM pickup_slots a JOIN pickup_slots b
  ON a.slot_date = b.slot_date AND a.id < b.id AND a.start_time < b.end_time AND b.start_time < a.end_time WHERE a.slot_date >= CURDATE()
UNION ALL SELECT '13. khung trùng giờ cùng ngày (quá khứ)', COUNT(*) FROM pickup_slots a JOIN pickup_slots b
  ON a.slot_date = b.slot_date AND a.id < b.id AND a.start_time < b.end_time AND b.start_time < a.end_time WHERE a.slot_date < CURDATE()
UNION ALL SELECT '14. giờ kết thúc > giờ bắt đầu', COUNT(*) FROM pickup_slots WHERE end_time <= start_time
UNION ALL SELECT '15. dịch vụ: giá > 0, thời gian > 0', COUNT(*) FROM laundry_services WHERE unit_price <= 0 OR processing_hours <= 0
UNION ALL SELECT '16. khung có cột active null', COUNT(*) FROM pickup_slots WHERE active IS NULL
UNION ALL SELECT '17. lịch sử có người đổi', COUNT(*) FROM order_histories WHERE changed_by_id IS NULL;
