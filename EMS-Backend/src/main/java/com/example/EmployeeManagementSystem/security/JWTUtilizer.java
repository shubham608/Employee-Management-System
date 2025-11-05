package com.example.EmployeeManagementSystem.security;

import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.util.Map;
import java.util.Date;
import java.util.HashMap;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;

@Service
public class JWTUtilizer {

    private final String SECRET_KEY_STRING = "eyJhcGkta2VcHFlM2huferch63edtgtyy6432345trfdxw3456ygfsw";
    private final SecretKey key = Keys.hmacShaKeyFor(SECRET_KEY_STRING.getBytes());

    public String generateJWTToken(String username, String role) {
        Map<String, Object> mp = new HashMap<>();
        mp.put("username", username);
        mp.put("role", role);

        return Jwts.builder()
                .claims(mp)
                .subject(username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 2))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public Map<String, String> validateToken(String token) {
        Map<String, String> res = new HashMap<>();
        try {
            Claims c = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            res.put("username", c.get("username", String.class));
            res.put("role", c.get("role", String.class));
            res.put("code", "200");
        } catch (ExpiredJwtException e) {
            res.put("code", "401");
            res.put("error", "token expired. Please login again");
        }
        return res;
    }
}
