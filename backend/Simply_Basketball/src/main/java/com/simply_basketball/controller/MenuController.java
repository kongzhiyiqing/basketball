package com.simply_basketball.controller;

import com.simply_basketball.common.Result;
import com.simply_basketball.dto.MenuDTO;
import com.simply_basketball.service.MenuService;
import com.simply_basketball.utils.UserContext;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class MenuController {

    private final MenuService menuService;

    /**
     * Get the current user's menu list
     * @return Menu list
     */
    @GetMapping("/menus")
    public Result<List<MenuDTO>> getUserMenus() {
        // Get the current user ID from ThreadLocal
        Long userId = UserContext.getUserId();
        List<MenuDTO> menus = menuService.getUserMenus(userId);
        return Result.success(menus);
    }
}