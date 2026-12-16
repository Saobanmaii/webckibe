package com.kiettran.cuoikiweb.config;

import com.kiettran.cuoikiweb.entity.LaundryService;
import com.kiettran.cuoikiweb.entity.PickupSlot;
import com.kiettran.cuoikiweb.entity.Role;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.repository.LaundryServiceRepository;
import com.kiettran.cuoikiweb.repository.PickupSlotRepository;
import com.kiettran.cuoikiweb.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Tạo dữ liệu mẫu mỗi khi app khởi động (CommandLineRunner chạy 1 lần sau khi app lên).
 * Bảng nào đã có dữ liệu thì bỏ qua, nên chạy lại nhiều lần không bị trùng.
 *
 * Tài khoản Nhân viên chỉ có thể tạo ở đây, vì ai tự đăng ký cũng chỉ là Khách hàng (R2).
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final LaundryServiceRepository serviceRepository;
    private final PickupSlotRepository slotRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, LaundryServiceRepository serviceRepository,
                           PickupSlotRepository slotRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.slotRepository = slotRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Tài khoản mẫu
        if (userRepository.count() == 0) {
            createUser("0900000001", "123456", "Nhân viên cửa hàng", "Cửa hàng giặt là", Role.STAFF);
            createUser("0911111111", "123456", "Khách hàng mẫu", "12 Lê Lợi, Quận 1", Role.CUSTOMER);
        }

        // 2. Bảng giá mẫu
        if (serviceRepository.count() == 0) {
            createService("GT01", "Giặt thường", "Giặt sấy", "kg", 25000, 24);
            createService("GK01", "Giặt khô", "Giặt khô & là", "cái", 50000, 48);
            createService("GC01", "Giặt chăn", "Chăn ga gối", "cái", 80000, 48);
            createService("LA01", "Là quần áo", "Giặt khô & là", "cái", 15000, 12);
        }

        // 3. Khung nhận đồ cho 7 ngày tới (nếu từ hôm nay trở đi chưa có khung nào)
        LocalDate today = LocalDate.now();
        if (slotRepository.findBySlotDateBetweenOrderBySlotDateAscStartTimeAsc(today, today.plusDays(6)).isEmpty()) {
            for (int i = 0; i < 7; i++) {
                LocalDate date = today.plusDays(i);
                createSlot(date, 8, 10);
                createSlot(date, 14, 16);
                createSlot(date, 18, 20);
            }
        }
    }

    private void createUser(String phone, String password, String fullName, String address, Role role) {
        User user = new User();
        user.setPhone(phone);
        user.setPassword(passwordEncoder.encode(password));
        user.setFullName(fullName);
        user.setAddress(address);
        user.setRole(role);
        userRepository.save(user);
    }

    private void createService(String code, String name, String category, String unit, long price, int hours) {
        LaundryService service = new LaundryService();
        service.setCode(code);
        service.setName(name);
        service.setCategory(category);
        service.setUnit(unit);
        service.setUnitPrice(BigDecimal.valueOf(price));
        service.setProcessingHours(hours);
        service.setActive(true);
        serviceRepository.save(service);
    }

    private void createSlot(LocalDate date, int startHour, int endHour) {
        PickupSlot slot = new PickupSlot();
        slot.setSlotDate(date);
        slot.setStartTime(LocalTime.of(startHour, 0));
        slot.setEndTime(LocalTime.of(endHour, 0));
        slot.setMaxOrders(5);
        slotRepository.save(slot);
    }
}
