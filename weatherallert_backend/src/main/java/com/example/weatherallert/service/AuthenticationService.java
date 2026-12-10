package com.example.weatherallert.service;
import com.example.weatherallert.entity.UserDataClass;
import com.example.weatherallert.repository.UserDataRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
@Service
public class AuthenticationService{
    private final UserDataRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    public AuthenticationService(UserDataRepository repository, PasswordEncoder passwordEncoder,
                                 AuthenticationManager authenticationManager,
                                 SecurityContextRepository securityContextRepository) {
        this.repository=repository;
        this.passwordEncoder=passwordEncoder;
        this.authenticationManager=authenticationManager;
        this.securityContextRepository=securityContextRepository;
    }
    public boolean registration(String login,String password){
        if(login==null||password==null||login.isBlank()||password.isBlank()){
            return false;
        }
        if(repository.existsById(login)){
            return false;
        }
        String hasPassword=passwordEncoder.encode(password);
        repository.save(new UserDataClass(login,hasPassword));
        return true;
    }
    public UserDetails login(String login,String password,HttpServletRequest httpRequest,HttpServletResponse httpResponse){
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(login, password));
        SecurityContext securityContext = SecurityContextHolder.createEmptyContext();
        securityContext.setAuthentication(auth);
        SecurityContextHolder.setContext(securityContext);
        securityContextRepository.saveContext(securityContext, httpRequest, httpResponse);
        return (UserDetails) auth.getPrincipal();
    }
    public boolean changePassword(String login, String currentPassword, String newPassword) {
        if(login == null || currentPassword == null || newPassword == null ||
           login.isBlank() || currentPassword.isBlank() || newPassword.isBlank()) {
            return false;
        }
        return repository.findById(login).map(user -> {
            if (passwordEncoder.matches(currentPassword, user.getPassword())) {
                String hashedPass=passwordEncoder.encode(newPassword);
                return repository.updatePasswordByLogin(login, hashedPass) > 0;
            }
            return false;
        }).orElse(false);
}
}