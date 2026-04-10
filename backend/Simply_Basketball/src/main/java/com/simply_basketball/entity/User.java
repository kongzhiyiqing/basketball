package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * User Entity
 */
@Data
@TableName("users")
public class User {
    
    @TableId(value = "user_id", type = IdType.ASSIGN_ID)
    private Long id;
    
    @TableField("username")
    private String username;
    
    @TableField("password_hash")        
    private String password;
    
    @TableField("email")
    private String email;
    
    @TableField("phone")
    private String phone;
    
    @TableField("address")
    private String address;
    
    @TableField("date_of_birth")
    private LocalDate dateOfBirth;
    
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField("role_id")
    private Integer roleId;
    
//    @TableLogic
//    private Integer deleted;
}