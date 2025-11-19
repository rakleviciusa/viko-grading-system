package com.viko.demo.controllers;

import com.viko.demo.dto.LoginDTO;
import com.viko.demo.dto.RegisterDTO;
import com.viko.demo.models.Role;
import com.viko.demo.models.UserEntity;
import com.viko.demo.repository.RoleRepository;
import com.viko.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginDTO loginDTO){
        UserEntity user = userRepository.findByUsername(loginDTO.getUsername()).orElse(null);

        if(user == null){
            return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);
        }

        if(!user.getPassword().equals(loginDTO.getPassword())){
            return new ResponseEntity<>("Invalid password", HttpStatus.UNAUTHORIZED);
        }

        String role = user.getRoles().get(0).getName();
        String message = "Login successful! Role: " + role + " ID: " + user.getId();

        return new ResponseEntity<>(message, HttpStatus.OK);
    }

    @PostMapping("/admin/create-user")
    public ResponseEntity<String> createUser(@RequestBody RegisterDTO registerDTO){
        String roleName = registerDTO.getRole().toUpperCase();

        if(!roleName.equals("TEACHER") && !roleName.equals("STUDENT")){
            return new ResponseEntity<>("Invalid role", HttpStatus.BAD_REQUEST);
        }

        String baseUsername = registerDTO.getName().toLowerCase().replaceAll("\\s+", "");
        String username = baseUsername;
        int counter = 1;

        while(userRepository.existsByUsername(username)){
            username = baseUsername + counter;
            counter++;
        }

        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setName(registerDTO.getName());
        user.setLastname(registerDTO.getLastname());
        user.setPassword(registerDTO.getLastname());

        Role role = roleRepository.findByName(roleName).orElse(null);
        if(role == null){
            return new ResponseEntity<>("Role not found", HttpStatus.BAD_REQUEST);
        }

        List<Role> roles = new ArrayList<>();
        roles.add(role);
        user.setRoles(roles);

        userRepository.save(user);

        String message = "User created - Username: " + username + ", Password: " + registerDTO.getLastname();
        return new ResponseEntity<>(message, HttpStatus.OK);
    }

    @GetMapping("/admin/users")
    public ResponseEntity<List<UserEntity>> getAllUsers(){
        List<UserEntity> users = userRepository.findAll();
        return new ResponseEntity<>(users, HttpStatus.OK);
    }

    @DeleteMapping("/admin/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id){
        if(!userRepository.existsById(id.intValue())){
            return new ResponseEntity<>("User not found", HttpStatus.NOT_FOUND);
        }

        userRepository.deleteById(id.intValue());
        return new ResponseEntity<>("User deleted successfully", HttpStatus.OK);
    }
}