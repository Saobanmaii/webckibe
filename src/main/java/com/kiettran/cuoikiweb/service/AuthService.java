package com.kiettran.cuoikiweb.service;

import com.kiettran.cuoikiweb.dto.LoginRequest;
import com.kiettran.cuoikiweb.dto.LoginResponse;
import com.kiettran.cuoikiweb.dto.RegisterRequest;
import com.kiettran.cuoikiweb.dto.UserResponse;
import com.kiettran.cuoikiweb.entity.Role;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.exception.ConflictException;
import com.kiettran.cuoikiweb.exception.NotFoundException;
import com.kiettran.cuoikiweb.exception.UnauthorizedException;
import com.kiettran.cuoikiweb.repository.UserRepository;
import com.kiettran.cuoikiweb.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Đăng ký, đăng nhập, đăng xuất. */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    // Spring tự truyền (inject) các đối tượng này vào khi tạo AuthService
    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /** Đăng ký tài khoản khách hàng (R1, R2, R3). */
    @Transactional
    public UserResponse register(RegisterRequest request) {
        // R1: không trùng số điện thoại
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new ConflictException("Số điện thoại đã được đăng ký");
        }

        User user = new User();
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getPassword())); // R3: băm mật khẩu
        user.setFullName(request.getFullName().trim());
        user.setAddress(request.getAddress());
        user.setRole(Role.CUSTOMER); // R2: tự đăng ký luôn là khách hàng

        userRepository.save(user);
        return UserResponse.from(user);
    }

    /** Đăng nhập: đúng SĐT + mật khẩu → cấp token. */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByPhone(request.getPhone()).orElse(null);

        // matches(): băm mật khẩu vừa nhập rồi so với chuỗi đã băm trong DB.
        // Không báo riêng "sai SĐT" hay "sai mật khẩu" để kẻ xấu không dò được SĐT nào đã đăng ký.
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Số điện thoại hoặc mật khẩu không đúng");
        }

        String token = jwtService.generateToken(user);
        return new LoginResponse(token, UserResponse.from(user));
    }

    /** Đăng xuất: tăng tokenVersion → mọi token cũ của user này bị từ chối (R4). */
    @Transactional
    public void logout(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));
        user.setTokenVersion(user.getTokenVersion() + 1);
        userRepository.save(user);
    }
}
