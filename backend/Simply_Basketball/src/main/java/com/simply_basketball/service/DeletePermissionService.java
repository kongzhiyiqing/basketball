package com.simply_basketball.service;

import com.simply_basketball.entity.User;
import com.simply_basketball.mapper.UserMapper;
import com.simply_basketball.utils.SecurityUtils;
import com.simply_basketball.utils.UserContext;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
@RequiredArgsConstructor
public class DeletePermissionService {

    private static final int ADMIN_ROLE_ID = 5;
    private static final int COACH_ROLE_ID = 3;
    private static final int MATCH_ASSISTANT_ROLE_ID = 4;
    private static final int PLAYER_ROLE_ID = 2;
    private static final int YOUTH_PLAYER_ROLE_ID = 6;
    private final UserMapper userMapper;

    public boolean canDelete() {
        return isAdmin();
    }

    public boolean isAdmin() {
        Integer currentRoleId = getCurrentRoleId();
        return currentRoleId != null && currentRoleId == ADMIN_ROLE_ID;
    }

    public boolean isCoach() {
        Integer currentRoleId = getCurrentRoleId();
        return currentRoleId != null && currentRoleId == COACH_ROLE_ID;
    }

    public boolean isMatchAssistant() {
        Integer currentRoleId = getCurrentRoleId();
        return currentRoleId != null && currentRoleId == MATCH_ASSISTANT_ROLE_ID;
    }

    public boolean isPlayer() {
        Integer currentRoleId = getCurrentRoleId();
        return currentRoleId != null && (currentRoleId == PLAYER_ROLE_ID || currentRoleId == YOUTH_PLAYER_ROLE_ID);
    }

    public boolean canManageTrainings() {
        return isCoach();
    }

    public boolean canManageMatches() {
        return isMatchAssistant();
    }

    public boolean canManageUsers() {
        return isAdmin();
    }

    public boolean canManagePlayersAndCoaches() {
        return isAdmin();
    }

    public boolean canUpdateUser(Long targetUserId) {
        Long currentUserId = getCurrentUserId();
        if (currentUserId == null || targetUserId == null) {
            return false;
        }
        return isAdmin() || currentUserId.equals(targetUserId);
    }

    public Integer getCurrentRoleId() {
        Long currentUserId = getCurrentUserId();
        if (currentUserId == null) {
            return null;
        }
        User currentUser = userMapper.selectById(currentUserId);
        return currentUser == null ? null : currentUser.getRoleId();
    }

    public Long getCurrentUserId() {
        Long contextUserId = UserContext.getUserId();
        if (contextUserId != null) {
            return contextUserId;
        }

        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) {
            return null;
        }

        HttpServletRequest request = attrs.getRequest();
        String token = request.getHeader("Authorization");
        if (!StringUtils.hasText(token)) {
            return null;
        }
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        try {
            if (!SecurityUtils.validateToken(token)) {
                return null;
            }
            return SecurityUtils.getUserIdFromToken(token);
        } catch (Exception e) {
            return null;
        }
    }

    public String getDeleteDeniedReason() {
        Long currentUserId = getCurrentUserId();
        Integer roleId = getCurrentRoleId();
        if (currentUserId == null) {
            return "No permission to delete: login required";
        }
        return "No permission to delete: current user_id=" + currentUserId + ", role_id=" + roleId + ", required role_id=5";
    }
}
