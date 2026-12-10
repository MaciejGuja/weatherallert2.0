package com.example.weatherallert.controller;
import com.example.weatherallert.dto.AuthRequest;
import com.example.weatherallert.dto.ChangePasswordRequest;
import com.example.weatherallert.service.AuthenticationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
@RestController
@RequestMapping("/auth")
public class AuthenticationController {
    private final AuthenticationService authService;

    public AuthenticationController(AuthenticationService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody AuthRequest request) {
        if (authService.registration(request.login(), request.password())) {
            return ResponseEntity.status(HttpStatus.CREATED).body("Zarejestrowano");
        }else{
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Login zajęty");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request,HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        try{
            UserDetails userDetails=authService.login(request.login(), request.password(),httpRequest,httpResponse);
            return ResponseEntity.ok(Map.of(
                "login", userDetails.getUsername(),
                "roles", userDetails.getAuthorities().stream().map(a -> a.getAuthority()).toList()
        ));
            }catch(AuthenticationException e){
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Błędny login lub hasło");
            }
            }

    @PostMapping("/changePassword")
    public ResponseEntity<String> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody ChangePasswordRequest request){
        if(authService.changePassword(
                userDetails.getUsername(),
                request.currentPassword(),
                request.newPassword())){
            return ResponseEntity.ok("Zmieniono Hasło");
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Błąd przy zmianie hasła");
    }
}