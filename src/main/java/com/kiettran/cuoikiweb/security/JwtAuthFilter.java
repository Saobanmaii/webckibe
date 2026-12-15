package com.kiettran.cuoikiweb.security;

import com.kiettran.cuoikiweb.entity.User;
import com.kiettran.cuoikiweb.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Chạy TRƯỚC mọi request để xác định "ai đang gọi API".
 *
 * Các bước:
 * 1. Đọc header  Authorization: Bearer <token>
 * 2. Kiểm tra chữ ký + hạn dùng của token
 * 3. Lấy user trong DB theo id trong token
 * 4. So "ver" trong token với tokenVersion trong DB (khác → đã đăng xuất → bỏ qua) (R4)
 * 5. Hợp lệ → gắn user vào SecurityContext, kèm quyền ROLE_CUSTOMER / ROLE_STAFF
 *
 * Không có token hoặc token sai thì KHÔNG báo lỗi ở đây, chỉ cho đi tiếp như "chưa đăng nhập".
 * Nếu API đó cần đăng nhập, SecurityConfig sẽ trả 401.
 *
 * (Class này được tạo bằng "new" trong SecurityConfig, không dùng @Component,
 *  để Spring Boot không đăng ký nó chạy thêm lần nữa ngoài chuỗi filter bảo mật.)
 */
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7); // bỏ chữ "Bearer "
            try {
                Claims claims = jwtService.parseToken(token);
                Long userId = Long.valueOf(claims.getSubject());
                Integer tokenVersion = claims.get("ver", Integer.class);

                User user = userRepository.findById(userId).orElse(null);

                if (user != null && tokenVersion != null && tokenVersion == user.getTokenVersion()) {
                    // Quyền phải có tiền tố "ROLE_" thì hasRole("STAFF") trong SecurityConfig mới nhận
                    List<SimpleGrantedAuthority> authorities =
                            List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));

                    // principal = user → trong Controller lấy ra bằng @AuthenticationPrincipal User currentUser
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(user, null, authorities);
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            } catch (JwtException | IllegalArgumentException e) {
                // Token sai / hết hạn → coi như chưa đăng nhập
            }
        }

        filterChain.doFilter(request, response); // cho request đi tiếp
    }
}
