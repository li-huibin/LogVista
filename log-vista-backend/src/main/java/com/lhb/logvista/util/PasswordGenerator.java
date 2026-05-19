package com.lhb.logvista.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String rawPassword = "LogVista@2024";
        String encodedPassword = encoder.encode(rawPassword);
        System.out.println("BCrypt encoded password: " + encodedPassword);
    }
}
