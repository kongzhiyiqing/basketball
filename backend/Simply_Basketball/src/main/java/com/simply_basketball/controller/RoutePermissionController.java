package com.simply_basketball.controller;

import com.simply_basketball.common.Result;
import com.simply_basketball.dto.RoutePermissionDTO;
import com.simply_basketball.service.RoutePermissionService;
import com.simply_basketball.utils.UserContext;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class RoutePermissionController {

    private final RoutePermissionService routePermissionService;

    /**
     * Get the current user's route permissions
     * @return Route permission list
     */
    @GetMapping("/routes")
    public Result<List<RoutePermissionDTO>> getUserRoutes() {
        // Get current user information from ThreadLocal
        Long userId = UserContext.getUserId();
        
        // Get route permissions
        List<RoutePermissionDTO> routes = routePermissionService.getUserRoutePermissions(userId, null);
        return Result.success(routes);
    }
}
 
 