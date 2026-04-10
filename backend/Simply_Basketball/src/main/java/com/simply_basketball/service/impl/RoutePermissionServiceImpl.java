package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.dto.RoutePermissionDTO;
import com.simply_basketball.entity.Permission;
import com.simply_basketball.mapper.PermissionMapper;
import com.simply_basketball.service.RoutePermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoutePermissionServiceImpl implements RoutePermissionService {

    private final PermissionMapper permissionMapper;

    @Override
    public List<RoutePermissionDTO> getUserRoutePermissions(Long userId, Integer roleId) {
        // 1. Get all menu type permissions
        LambdaQueryWrapper<Permission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Permission::getPermissionType, 1)  // Menu type
               .orderByAsc(Permission::getOrderNum);  // Sort by display order
        
        List<Permission> permissions = permissionMapper.selectList(wrapper);
        
        // 2. Convert to tree structure
        return buildPermissionTree(permissions);
    }

    private List<RoutePermissionDTO> buildPermissionTree(List<Permission> permissions) {
        // 1. Convert to DTO
        List<RoutePermissionDTO> dtoList = permissions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        // 2. Build parent-child relationship
        Map<Long, List<RoutePermissionDTO>> parentChildMap = dtoList.stream()
                .collect(Collectors.groupingBy(RoutePermissionDTO::getParentId));

        // 3. Find top level menus
        return dtoList.stream()
                .filter(dto -> dto.getParentId() == 0L)  // Top level menus have parentId 0
                .peek(dto -> dto.setChildren(getChildren(dto.getPermId(), parentChildMap)))
                .collect(Collectors.toList());
    }

    private List<RoutePermissionDTO> getChildren(Long parentId, Map<Long, List<RoutePermissionDTO>> parentChildMap) {
        List<RoutePermissionDTO> children = parentChildMap.get(parentId);
        if (children == null) {
            return new ArrayList<>();
        }
        
        // Recursively set child menus
        children.forEach(child -> 
            child.setChildren(getChildren(child.getPermId(), parentChildMap))
        );
        
        return children;
    }

    private RoutePermissionDTO convertToDTO(Permission permission) {
        RoutePermissionDTO dto = new RoutePermissionDTO();
        dto.setPermId(permission.getPermissionId().longValue());
        dto.setParentId(permission.getParentId().longValue());
        dto.setName(permission.getPermissionName());
        dto.setPath(permission.getRoutePath());
        dto.setComponent(permission.getComponentPath());
        return dto;
    }
}
 
 