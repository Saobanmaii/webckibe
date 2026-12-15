package com.kiettran.cuoikiweb.config;

import com.kiettran.cuoikiweb.repository.UserRepository;
import com.kiettran.cuoikiweb.security.JwtAuthFilter;
import com.kiettran.cuoikiweb.security.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Cấu hình bảo mật. TOÀN BỘ phân quyền theo URL nằm ở đây.
 *
 * Muốn thêm vai trò ADMIN: thêm ADMIN vào enum Role, rồi thêm 1 dòng như
 *   .requestMatchers("/api/admin/**").hasRole("ADMIN")
 */
@Configuration
public class SecurityConfig {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public SecurityConfig(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Tắt CSRF: chỉ cần khi dùng cookie/session. Mình gửi token qua header nên không cần.
                .csrf(csrf -> csrf.disable())
                // Cho phép FE ở cổng khác (localhost:5173) gọi API, cấu hình ở hàm corsConfigurationSource()
                .cors(Customizer.withDefaults())
                // STATELESS: server không tạo session, mỗi request tự mang token theo
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // ===== PHÂN QUYỀN THEO URL (đọc từ trên xuống, khớp dòng nào dùng dòng đó) =====
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()

                        // Công khai: không cần đăng nhập
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/services/**", "/api/slots/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/orders/estimate").permitAll()

                        // Chỉ nhân viên
                        .requestMatchers("/api/staff/**").hasRole("STAFF")
                        .requestMatchers("/api/services/**", "/api/slots/**").hasRole("STAFF") // thêm/sửa/xóa (GET đã cho công khai ở trên)

                        // Chỉ khách hàng
                        .requestMatchers(HttpMethod.POST, "/api/orders").hasRole("CUSTOMER")
                        .requestMatchers("/api/orders/my", "/api/orders/*/cancel").hasRole("CUSTOMER")

                        // Còn lại (/api/users/me, /api/auth/logout, /api/orders/{id}...): chỉ cần đăng nhập
                        .anyRequest().authenticated())

                // Trả lỗi 401 / 403 dạng JSON có lý do (mặc định Spring trả trang trống)
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, e) ->
                                writeError(response, 401, "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn"))
                        .accessDeniedHandler((request, response, e) ->
                                writeError(response, 403, "Bạn không có quyền thực hiện thao tác này")))

                // Chạy JwtAuthFilter trước filter đăng nhập mặc định của Spring
                .addFilterBefore(new JwtAuthFilter(jwtService, userRepository),
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /** Băm mật khẩu bằng BCrypt (R3). Mỗi lần băm ra chuỗi khác nhau nhờ "salt" ngẫu nhiên. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** CORS: cho phép trình duyệt ở các địa chỉ FE dưới đây gọi API. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:3000"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    /** Ghi JSON lỗi giống định dạng ApiError. */
    private static void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"status\":" + status
                + ",\"message\":\"" + message + "\""
                + ",\"timestamp\":\"" + LocalDateTime.now() + "\"}");
    }
}
