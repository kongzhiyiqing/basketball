package com.simply_basketball.service.impl;

import com.simply_basketball.dto.MenuDTO;
import com.simply_basketball.entity.User;
import com.simply_basketball.entity.enums.UserRole;
import com.simply_basketball.mapper.UserMapper;
import com.simply_basketball.service.MenuService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuServiceImpl implements MenuService {

    private final UserMapper userMapper;

    @Override
    public List<MenuDTO> getUserMenus(Long userId) {
        // 1. Get user information
        User user = userMapper.selectById(userId);
        if (user == null) {
            return new ArrayList<>();
        }

        // 2. Build basic layout
        List<MenuDTO> menus = new ArrayList<>();
        MenuDTO layoutMenu = new MenuDTO();
        layoutMenu.setPath("/personal");
        layoutMenu.setComponent("Layout");
        layoutMenu.setChildren(new ArrayList<>());

        // 3. Add submenus based on role
        addCommonMenus(layoutMenu.getChildren()); // Add common menus for all roles
        addRoleSpecificMenus(layoutMenu.getChildren(), user.getRoleId()); // Add role-specific menus

        menus.add(layoutMenu);
        return menus;
    }

    private void addCommonMenus(List<MenuDTO> children) {
        // Profile menu - available for all roles
        MenuDTO profileMenu = new MenuDTO();
        profileMenu.setPath("profile");
        profileMenu.setComponent("views/profile/index");
        profileMenu.setName("Profile");
        
        MenuDTO.MetaDTO profileMeta = new MenuDTO.MetaDTO();
        profileMeta.setTitle("Profile");
        profileMeta.setIcon("user");
        profileMenu.setMeta(profileMeta);

        children.add(profileMenu);
    }

    private void addRoleSpecificMenus(List<MenuDTO> children, Integer roleId) {
        // Add role-specific menus based on role ID
        if (roleId == UserRole.COACH.getId()) {
            addCoachMenus(children);
        } else if (roleId == UserRole.PLAYER.getId() || roleId == UserRole.YOUTH_PLAYER.getId()) {
            addPlayerMenus(children);
        } else if (roleId == UserRole.CHAIRMAN_ASSISTANT.getId()) {
            addChairmanAssistantMenus(children);
        } else if (roleId == UserRole.MEMBER_ASSISTANT.getId()) {
            addMemberAssistantMenus(children);
        }
    }

    private void addCoachMenus(List<MenuDTO> children) {
        // Coach specific menu
        MenuDTO teamManagement = new MenuDTO();
        teamManagement.setPath("team-management");
        teamManagement.setComponent("views/team/index");
        teamManagement.setName("Team Management");
        
        MenuDTO.MetaDTO teamMeta = new MenuDTO.MetaDTO();
        teamMeta.setTitle("Team Management");
        teamMeta.setIcon("team");
        teamManagement.setMeta(teamMeta);

        children.add(teamManagement);
    }

    private void addPlayerMenus(List<MenuDTO> children) {
        // Player specific menu
        MenuDTO trainingRecord = new MenuDTO();
        trainingRecord.setPath("training-record");
        trainingRecord.setComponent("views/training/index");
        trainingRecord.setName("Training Record");
        
        MenuDTO.MetaDTO trainingMeta = new MenuDTO.MetaDTO();
        trainingMeta.setTitle("Training Record");
        trainingMeta.setIcon("clipboard");
        trainingRecord.setMeta(trainingMeta);

        children.add(trainingRecord);
    }

    private void addChairmanAssistantMenus(List<MenuDTO> children) {
        // Chairman/Assistant specific menu
        MenuDTO systemManagement = new MenuDTO();
        systemManagement.setPath("system");
        systemManagement.setComponent("views/system/index");
        systemManagement.setName("System Management");
        
        MenuDTO.MetaDTO systemMeta = new MenuDTO.MetaDTO();
        systemMeta.setTitle("System Management");
        systemMeta.setIcon("setting");
        systemManagement.setMeta(systemMeta);

        children.add(systemManagement);
    }

    private void addMemberAssistantMenus(List<MenuDTO> children) {
        // Member Assistant specific menu
        MenuDTO memberManagement = new MenuDTO();
        memberManagement.setPath("member-management");
        memberManagement.setComponent("views/member/index");
        memberManagement.setName("Member Management");
        
        MenuDTO.MetaDTO memberMeta = new MenuDTO.MetaDTO();
        memberMeta.setTitle("Member Management");
        memberMeta.setIcon("users");
        memberManagement.setMeta(memberMeta);

        children.add(memberManagement);
    }
}