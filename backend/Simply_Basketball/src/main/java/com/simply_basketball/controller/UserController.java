package com.simply_basketball.controller;

import com.simply_basketball.common.Result;
import com.simply_basketball.dto.UserLoginDTO;
import com.simply_basketball.dto.UserRegisterDTO;
import com.simply_basketball.dto.LoginResponseDTO;
import com.simply_basketball.dto.UserListDTO;
import com.simply_basketball.entity.User;
import com.simply_basketball.service.DeletePermissionService;
import com.simply_basketball.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final DeletePermissionService deletePermissionService;

    private boolean canDelete() {
        return deletePermissionService.canDelete();
    }

    private Result<Void> validateRoleUpdatePermission(User existingUser, User requestUser) {
        if (existingUser == null || requestUser == null) {
            return null;
        }
        Integer requestedRoleId = requestUser.getRoleId();
        if (requestedRoleId == null) {
            return null;
        }
        Integer existingRoleId = existingUser.getRoleId();
        boolean roleChanged = existingRoleId == null || !existingRoleId.equals(requestedRoleId);
        if (roleChanged && !deletePermissionService.canManageUsers()) {
            return Result.error("No permission to change role");
        }
        return null;
    }

    @PostMapping("/register")
    public Result<User> register(@RequestBody UserRegisterDTO registerDTO) {
        try {
            User user = userService.register(registerDTO);
            return Result.success(user);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/login")
    public Result<LoginResponseDTO> login(@RequestBody UserLoginDTO loginDTO) {
        try {
            LoginResponseDTO response = userService.login(loginDTO);
            return Result.success(response);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    /**
     * Get user list
     * @param page Page number (optional)
     * @param size Page size (optional)
     * @return User list
     */
    @GetMapping("/list")
    public Result<List<UserListDTO>> getUserList(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        if (!deletePermissionService.canManageUsers()) {
            return Result.error("No permission to view user list");
        }
        try {
            List<UserListDTO> users = userService.getUserList(page, size);
            return Result.success(users);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/current")
    public Result<User> getCurrentUser() {
        Long currentUserId = deletePermissionService.getCurrentUserId();
        if (currentUserId == null) {
            return Result.error(401, "Not logged in");
        }
        User user = userService.getUserById(currentUserId);
        if (user == null) {
            return Result.error("Current user does not exist");
        }
        return Result.success(user);
    }

    @PutMapping("/current")
    public Result<Void> updateCurrentUser(@RequestBody User user) {
        Long currentUserId = deletePermissionService.getCurrentUserId();
        if (currentUserId == null) {
            return Result.error(401, "Not logged in");
        }
        User existing = userService.getUserById(currentUserId);
        if (existing == null) {
            return Result.error("Current user does not exist");
        }
        Result<Void> roleCheck = validateRoleUpdatePermission(existing, user);
        if (roleCheck != null) {
            return roleCheck;
        }
        boolean success = userService.updateUser(currentUserId, user);
        if (!success) {
            return Result.error("Failed to update current user");
        }
        return Result.success();
    }

    @GetMapping("/{userId}")
    public Result<User> getUserById(@PathVariable Long userId) {
        if (!deletePermissionService.canManageUsers()) {
            return Result.error("No permission to view user");
        }
        User user = userService.getUserById(userId);
        if (user == null) {
            return Result.error("User does not exist");
        }
        return Result.success(user);
    }

    @GetMapping("/by-username")
    public Result<User> getUserByUsername(@RequestParam String username) {
        if (!deletePermissionService.canManageUsers()) {
            return Result.error("No permission to view user");
        }
        User user = userService.findByUsername(username);
        if (user == null) {
            return Result.error("User does not exist");
        }
        return Result.success(user);
    }

    @PutMapping("/{userId}")
    public Result<Void> updateUser(@PathVariable Long userId, @RequestBody User user) {
        if (!deletePermissionService.canUpdateUser(userId)) {
            return Result.error("No permission to update user");
        }
        User existing = userService.getUserById(userId);
        if (existing == null) {
            return Result.error("User does not exist");
        }
        Result<Void> roleCheck = validateRoleUpdatePermission(existing, user);
        if (roleCheck != null) {
            return roleCheck;
        }
        boolean success = userService.updateUser(userId, user);
        if (!success) {
            return Result.error("Failed to update user");
        }
        return Result.success();
    }

    @PutMapping("/by-username")
    public Result<Void> updateUserByUsername(@RequestParam String username, @RequestBody User user) {
        if (!deletePermissionService.canManageUsers()) {
            return Result.error("No permission to update user");
        }
        User existing = userService.findByUsername(username);
        if (existing == null) {
            return Result.error("User does not exist");
        }
        boolean success = userService.updateUser(existing.getId(), user);
        if (!success) {
            return Result.error("Failed to update user");
        }
        return Result.success();
    }

    @DeleteMapping("/{userId}")
    public Result<Void> deleteUser(@PathVariable Long userId) {
        if (!canDelete()) {
            return Result.error("No permission to delete user");
        }
        boolean success = userService.deleteUser(userId);
        if (!success) {
            return Result.error("Failed to delete user");
        }
        return Result.success();
    }
}