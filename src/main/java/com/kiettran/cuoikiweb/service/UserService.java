package com.kiettran.cuoikiweb.service;

import com.kiettran.cuoikiweb.dto.UpdateProfileRequest;
import com.kiettran.cuoikiweb.dto.UserResponse;
import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.exception.ApiException;
import com.kiettran.cuoikiweb.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Hồ sơ cá nhân (R5). */
@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(Long userId) {
        return UserResponse.from(findUser(userId));
    }

    /** Sửa họ tên, số điện thoại, địa chỉ. Số điện thoại mới không được trùng tài khoản khác. */
    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUser(userId);

        String phone = request.getPhone().trim();
        if (userRepository.existsByPhoneAndIdNot(phone, userId)) {
            throw new ApiException(HttpStatus.CONFLICT, "Số điện thoại đã được tài khoản khác sử dụng");
        }

        user.setPhone(phone);
        user.setFullName(request.getFullName().trim());
        user.setAddress(request.getAddress());
        userRepository.save(user);
        return UserResponse.from(user);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));
    }
}
