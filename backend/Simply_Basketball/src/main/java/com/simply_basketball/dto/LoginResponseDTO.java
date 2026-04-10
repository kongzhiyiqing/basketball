package com.simply_basketball.dto;

import lombok.Data;

@Data
public class LoginResponseDTO {
    private String token;
    private Integer roleId;
    private String roleName;
    
    public LoginResponseDTO(String token, Integer roleId, String roleName) {
        this.token = token;
        this.roleId = roleId;
        this.roleName = roleName;
    }
} 