package com.simply_basketball.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class UserListDTO {
    private Long id;
    private String username;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private String roleName;
} 