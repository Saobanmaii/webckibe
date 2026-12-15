package com.kiettran.cuoikiweb.security;

import com.kiettran.cuoikiweb.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Tạo và đọc JWT.
 *
 * Token gồm 3 phần "header.payload.chữ_ký". Payload của mình:
 *   { "sub": "3", "role": "CUSTOMER", "ver": 0, "iat": ..., "exp": ... }
 *   - sub  : id người dùng
 *   - ver  : tokenVersion lúc đăng nhập (đăng xuất sẽ tăng số này trong DB → token cũ hết hiệu lực)
 *   - iat/exp: thời điểm cấp / hết hạn
 *
 * Payload chỉ mã hóa base64, AI CŨNG ĐỌC ĐƯỢC → không để mật khẩu trong token.
 * An toàn nhờ chữ ký: tạo bằng secret key chỉ server biết, ai sửa payload là chữ ký sai.
 */
@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMinutes;

    // @Value lấy giá trị từ application.properties
    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-minutes}") long expirationMinutes) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMinutes = expirationMinutes;
    }

    /** Tạo token khi đăng nhập thành công. */
    public String generateToken(User user) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + expirationMinutes * 60 * 1000);

        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim("role", user.getRole().name())
                .claim("ver", user.getTokenVersion())
                .issuedAt(now)
                .expiration(expiration)
                .signWith(key)
                .compact();
    }

    /**
     * Đọc token: kiểm tra chữ ký + hạn dùng rồi trả về payload.
     * Token bị sửa, sai chữ ký hoặc hết hạn → ném JwtException.
     */
    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
