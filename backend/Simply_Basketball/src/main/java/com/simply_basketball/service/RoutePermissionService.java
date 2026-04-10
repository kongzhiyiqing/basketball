package com.simply_basketball.service;

import com.simply_basketball.dto.RoutePermissionDTO;
import java.util.List;

public interface RoutePermissionService {
    /**
     * Get user's route permissions
     * @param userId User ID
     * @param roleId Role ID
     * @return List of route permissions
     */
    List<RoutePermissionDTO> getUserRoutePermissions(Long userId, Integer roleId);
}