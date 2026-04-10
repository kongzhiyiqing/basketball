package com.simply_basketball.dto;

import lombok.Data;
import java.util.List;

@Data
public class RoutePermissionDTO {
    private Long permId;
    private Long parentId;      // Parent Permission ID
    private String name;        // Permission Name
    private String path;        // Route Path
    private String component;   // Component Path
    private List<RoutePermissionDTO> children;  // Child Routes
}