package com.simply_basketball.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.util.DigestUtils;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.UUID;

public class SecurityUtils {
    private static final String JWT_SECRET = "simply_basketball_secret_key_with_sufficient_length_for_hs256";
    private static final long JWT_EXPIRATION = 24 * 60 * 60 * 1000; // 24 hours
    private static final Key SIGNING_KEY = Keys.hmacShaKeyFor(JWT_SECRET.getBytes(StandardCharsets.UTF_8));

    /**
     * Generate salted password
     */
    public static String encryptPassword(String password) {
        // Generate random salt
        String salt = UUID.randomUUID().toString().replace("-", "");
        // Add salt and perform MD5 encryption
        String encryptedPwd = DigestUtils.md5DigestAsHex((password + salt).getBytes());
        // Return salt + encrypted, separated by :
        return salt + ":" + encryptedPwd;
    }

    /**
     * Verify password
     */
    public static boolean verifyPassword(String password, String storedPassword) {
        String[] parts = storedPassword.split(":");
        if (parts.length != 2) {
            return false;
        }
        String salt = parts[0];
        String encryptedStoredPwd = parts[1];
        // Encrypt input password with same salt
        String encryptedInputPwd = DigestUtils.md5DigestAsHex((password + salt).getBytes());
        return encryptedStoredPwd.equals(encryptedInputPwd);
    }

    /**
     * Generate JWT token with user ID and role
     */
    public static String generateToken(Long userId, String role) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + JWT_EXPIRATION);

        return Jwts.builder()
                .setSubject(userId.toString())
                .claim("role", role)  // Add role information
                .setIssuedAt(now)
                .setExpiration(expiration)
                .signWith(SIGNING_KEY, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Get user ID from token
     */
    public static Long getUserIdFromToken(String token) {
        Claims claims = Jwts.parser()
                .setSigningKey(SIGNING_KEY)
                .parseClaimsJws(token)
                .getBody();

        return Long.parseLong(claims.getSubject());
    }

    /**
     * Get role from token
     */
    public static String getRoleFromToken(String token) {
        Claims claims = Jwts.parser()
                .setSigningKey(SIGNING_KEY)
                .parseClaimsJws(token)
                .getBody();

        return claims.get("role", String.class);
    }

    /**
     * Validate token
     */
    public static boolean validateToken(String token) {
        try {
            Jwts.parser().setSigningKey(SIGNING_KEY).parseClaimsJws(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}