package com.grampanchayat.cms.security;

import com.grampanchayat.cms.entity.UserRole;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class JwtService {

    private static final String HMAC_ALG = "HmacSHA256";
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();

    private final byte[] secretBytes;
    private final long expirationMs;
    private final ObjectMapper objectMapper;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs,
            ObjectMapper objectMapper) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMs = expirationMs;
        this.objectMapper = objectMapper;
    }

    public String generateToken(AuthenticatedUser user) {
        long nowSec = Instant.now().getEpochSecond();
        long expSec = nowSec + Math.max(expirationMs / 1000L, 60L);

        Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("sub", String.valueOf(user.getId()));
        payload.put("email", user.getEmail());
        payload.put("name", user.getFullName());
        payload.put("role", user.getRole().name());
        if (user.getPanchayatId() != null) {
            payload.put("panchayatId", user.getPanchayatId());
        }
        payload.put("iat", nowSec);
        payload.put("exp", expSec);

        try {
            String headerEnc = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(header));
            String payloadEnc = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = headerEnc + "." + payloadEnc;
            String signatureEnc = sign(signingInput);
            return signingInput + "." + signatureEnc;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate JWT token", ex);
        }
    }

    public Optional<AuthenticatedUser> parseAndValidate(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return Optional.empty();
            }
            String signingInput = parts[0] + "." + parts[1];
            String expectedSig = sign(signingInput);
            if (!MessageDigest.isEqual(
                    expectedSig.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8))) {
                return Optional.empty();
            }

            byte[] payloadBytes = URL_DECODER.decode(parts[1]);
            Map<String, Object> claims = objectMapper.readValue(payloadBytes, new TypeReference<>() {});

            Object expObj = claims.get("exp");
            long expSec = expObj instanceof Number n ? n.longValue() : Long.parseLong(String.valueOf(expObj));
            if (Instant.now().getEpochSecond() >= expSec) {
                return Optional.empty();
            }

            Long id = Long.parseLong(String.valueOf(claims.get("sub")));
            String email = String.valueOf(claims.get("email"));
            String name = String.valueOf(claims.get("name"));
            UserRole role = UserRole.valueOf(String.valueOf(claims.get("role")));
            Object pIdObj = claims.get("panchayatId");
            Long panchayatId = pIdObj == null ? null : (pIdObj instanceof Number n ? n.longValue() : Long.parseLong(String.valueOf(pIdObj)));
            return Optional.of(new AuthenticatedUser(id, email, name, role, panchayatId));
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private String sign(String signingInput) throws Exception {
        Mac mac = Mac.getInstance(HMAC_ALG);
        mac.init(new SecretKeySpec(secretBytes, HMAC_ALG));
        byte[] rawSig = mac.doFinal(signingInput.getBytes(StandardCharsets.UTF_8));
        return URL_ENCODER.encodeToString(rawSig);
    }
}
