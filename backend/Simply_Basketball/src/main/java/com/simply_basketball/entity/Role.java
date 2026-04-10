package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * Role Entity
 */
@Data
@TableName("roles")
public class Role {
    
    @TableId(value = "role_id", type = IdType.AUTO)
    private Integer roleId;
    
    private String roleName;
    
    private String description;
}