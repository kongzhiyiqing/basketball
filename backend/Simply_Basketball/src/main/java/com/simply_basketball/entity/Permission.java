package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * Permission Entity
 */
@Data
@TableName("permission")
public class Permission {
    @TableId(value = "perm_id", type = IdType.AUTO)
    private Integer permissionId;
    
    @TableField("perm_name")
    private String permissionName;

    @TableField("perm_key")
    private String permissionKey;

    @TableField("perm_type")
    private Integer permissionType;

    @TableField("parent_id")
    private Integer parentId;

    @TableField("route_path")
    private String routePath;

    @TableField("component_path")
    private String componentPath;

    @TableField("order_num")
    private Integer orderNum;
}