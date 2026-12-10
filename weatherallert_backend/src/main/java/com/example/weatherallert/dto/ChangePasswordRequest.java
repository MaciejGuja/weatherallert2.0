package com.example.weatherallert.dto;
public record ChangePasswordRequest(String login, String currentPassword, String newPassword) {}