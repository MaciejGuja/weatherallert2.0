package com.example.weatherallert.security;

import com.example.weatherallert.entity.UserDataClass;
import com.example.weatherallert.repository.UserDataRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final UserDataRepository repository;

    public CustomUserDetailsService(UserDataRepository repository) {
        this.repository = repository;
    }
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        UserDataClass user = repository.findById(username)
                .orElseThrow(() -> new UsernameNotFoundException("Nie znaleziono użytkownika: " + username));
        return User.withUsername(user.getLogin())
                .password(user.getPassword())
                .roles("USER")
                .build();
    }
}