package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * Role-Permission Association Entity
 */
@Data
@TableName("role_permissions")
public class RolePermission {
    @TableId(value = "role_permission_id", type = IdType.AUTO)
    private Integer rolePermissionId;
    
    private Integer roleId;
    
    private Integer permissionId;
}