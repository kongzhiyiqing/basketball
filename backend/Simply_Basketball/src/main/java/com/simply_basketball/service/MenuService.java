package com.simply_basketball.service;

import com.simply_basketball.dto.MenuDTO;
import java.util.List;

public interface MenuService {
    /**
     * Get user's menu permissions list
     * @param userId User ID
     * @return List of menus
     */
    List<MenuDTO> getUserMenus(Long userId);
}