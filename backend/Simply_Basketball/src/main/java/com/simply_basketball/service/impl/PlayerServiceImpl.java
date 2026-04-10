package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.dto.PlayerDTO;
import com.simply_basketball.dto.PlayerDetailDTO;
import com.simply_basketball.dto.PlayerSkillDTO;
import com.simply_basketball.dto.PlayerSkillsForVisitorDTO;
import com.simply_basketball.dto.SkillAssessmentDTO;
import com.simply_basketball.entity.*;
import com.simply_basketball.service.PlayerService;
import com.simply_basketball.mapper.*;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PlayerServiceImpl implements PlayerService {

    @Autowired
    private PlayerMapper playerMapper;
    
    @Autowired
    private TeamMapper teamMapper;
    
    @Autowired
    private YouthPlayerMapper youthPlayerMapper;
    
    @Autowired
    private PlayerSkillMapper playerSkillMapper;
    
    @Autowired
    private SkillCategoryMapper skillCategoryMapper;
    
    @Autowired
    private SkillItemMapper skillItemMapper;
    
    @Autowired
    private UserMapper userMapper;

    @Override
    public List<PlayerDTO> getPlayers(Integer teamId) {
//构建查询条件
        LambdaQueryWrapper<Player> wrapper = new LambdaQueryWrapper<>();
        if (teamId != null) {
            wrapper.eq(Player::getTeamId, teamId);
        }
        
//查询播放器列表
        return playerMapper.selectList(wrapper).stream().map(player -> {
            PlayerDTO dto = new PlayerDTO();
            BeanUtils.copyProperties(player, dto);
            
            // Get team name
            Team team = teamMapper.selectById(player.getTeamId());
            if (team != null) {
                dto.setTeamName(team.getTeamName());
            }
            
            return dto;
        }).collect(Collectors.toList());
    }

    @Override
    public PlayerDetailDTO getPlayerDetail(Long playerId) {
        // Get basic information
        Player player = playerMapper.selectById(playerId);
        if (player == null) {
            return null;
        }
        
        PlayerDetailDTO dto = new PlayerDetailDTO();
        BeanUtils.copyProperties(player, dto);
        
        // Get team information
        Team team = teamMapper.selectById(player.getTeamId());
        if (team != null) {
            dto.setTeamName(team.getTeamName());
        }
        
        // If youth player, get additional information
        if (Boolean.TRUE.equals(player.getIsYouthPlayer())) {
            YouthPlayer youthPlayer = youthPlayerMapper.selectById(playerId);
            if (youthPlayer != null) {
                BeanUtils.copyProperties(youthPlayer, dto);
            }
        }
        
        // Get skill assessment information
        LambdaQueryWrapper<PlayerSkill> skillWrapper = new LambdaQueryWrapper<>();
        skillWrapper.eq(PlayerSkill::getPlayerId, playerId);
        List<PlayerSkill> skills = playerSkillMapper.selectList(skillWrapper);
        
        dto.setSkills(skills.stream().map(skill -> {
            PlayerSkillDTO skillDTO = new PlayerSkillDTO();
            BeanUtils.copyProperties(skill, skillDTO);
            return skillDTO;
        }).collect(Collectors.toList()));
        
        return dto;
    }

    @Override
    public PlayerSkillsForVisitorDTO getPlayerSkillsForVisitor(Long playerId) {
        // Get player basic information
        Player player = playerMapper.selectById(playerId);
        if (player == null) {
            return null;
        }
        
        PlayerSkillsForVisitorDTO dto = new PlayerSkillsForVisitorDTO();
        dto.setPlayerName(player.getPlayerName());
        dto.setPlayerImage(player.getPlayerImage());
        dto.setPosition(player.getPosition() != null ? player.getPosition().toString() : null);
        dto.setIsYouthPlayer(player.getIsYouthPlayer());
        
        // Get user birth date
        User user = userMapper.selectById(player.getUserId());
        if (user != null) {
            dto.setBirthDate(user.getDateOfBirth());
        }
        
        // Get team information
        Team team = teamMapper.selectById(player.getTeamId());
        if (team != null) {
            dto.setTeamName(team.getTeamName());
        }
        
        // Get all skill categories
        List<SkillCategory> categories = skillCategoryMapper.selectList(null);
        
        // Get all skill items
        List<SkillItem> allItems = skillItemMapper.selectList(null);
        Map<Long, List<SkillItem>> itemsByCategory = allItems.stream()
            .collect(Collectors.groupingBy(SkillItem::getCategoryId));
        
        // Get all player skill assessments
        LambdaQueryWrapper<PlayerSkill> skillWrapper = new LambdaQueryWrapper<>();
        skillWrapper.eq(PlayerSkill::getPlayerId, playerId);
        List<PlayerSkill> playerSkills = playerSkillMapper.selectList(skillWrapper);
        Map<Long, Integer> skillLevels = playerSkills.stream()
            .collect(Collectors.toMap(PlayerSkill::getItemId, PlayerSkill::getLevel));
        
        // Assemble skill category data
        List<PlayerSkillsForVisitorDTO.SkillCategoryDTO> skillCategories = new ArrayList<>();
        for (SkillCategory category : categories) {
            PlayerSkillsForVisitorDTO.SkillCategoryDTO categoryDTO = new PlayerSkillsForVisitorDTO.SkillCategoryDTO();
            categoryDTO.setSkillCategoryId(category.getCategoryId());
            categoryDTO.setSkillCategoryName(category.getCategoryName());
            
            List<SkillItem> items = itemsByCategory.getOrDefault(category.getCategoryId(), new ArrayList<>());
            List<PlayerSkillsForVisitorDTO.SkillItemWithLevel> itemsWithLevel = items.stream()
                .map(item -> {
                    PlayerSkillsForVisitorDTO.SkillItemWithLevel itemDTO = new PlayerSkillsForVisitorDTO.SkillItemWithLevel();
                    itemDTO.setItemId(item.getItemId());
                    itemDTO.setItemName(item.getItemName());
                    itemDTO.setLevel(skillLevels.getOrDefault(item.getItemId(), 0));
                    return itemDTO;
                })
                .collect(Collectors.toList());
            
            categoryDTO.setItems(itemsWithLevel);
            skillCategories.add(categoryDTO);
        }
        
        dto.setSkills(skillCategories);
        return dto;
    }

    @Override
    public List<SkillCategory> getAllSkillCategories() {
        return skillCategoryMapper.selectList(null);
    }

    @Override
    public List<SkillItem> getSkillItems(Long categoryId) {
        LambdaQueryWrapper<SkillItem> wrapper = new LambdaQueryWrapper<>();
        if (categoryId != null) {
            wrapper.eq(SkillItem::getCategoryId, categoryId);
        }
        return skillItemMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public boolean assessPlayerSkills(SkillAssessmentDTO assessment) {
        // Verify player exists
        Player player = playerMapper.selectById(assessment.getPlayerId());
        if (player == null) {
            throw new RuntimeException("Player not found");
        }

        try {
            // Check if player has any skill records
            LambdaQueryWrapper<PlayerSkill> checkWrapper = new LambdaQueryWrapper<>();
            checkWrapper.eq(PlayerSkill::getPlayerId, assessment.getPlayerId());
            Long skillCount = playerSkillMapper.selectCount(checkWrapper);
            boolean isFirstAssessment = skillCount == 0;

            // Batch save skill assessments
            for (SkillAssessmentDTO.SkillItemAssessment item : assessment.getAssessments()) {
                // Verify skill item exists
                SkillItem skillItem = skillItemMapper.selectById(item.getItemId());
                if (skillItem == null) {
                    throw new RuntimeException("Skill item not found: " + item.getItemId());
                }

                // Validate rating range
                if (item.getLevel() < 1 || item.getLevel() > 5) {
                    throw new RuntimeException("Invalid skill level: " + item.getLevel());
                }

                // Create skill assessment record
                PlayerSkill playerSkill = new PlayerSkill();
                playerSkill.setPlayerId(assessment.getPlayerId());
                playerSkill.setItemId(item.getItemId());
                playerSkill.setLevel(item.getLevel());
                playerSkill.setComments(item.getComments());
                playerSkill.setAssessedTime(LocalDateTime.now());

                if (isFirstAssessment) {
                    // If first assessment, insert directly
                    playerSkillMapper.insert(playerSkill);
                } else {
                    // If not first assessment, check if skill item assessment exists
                    LambdaQueryWrapper<PlayerSkill> wrapper = new LambdaQueryWrapper<>();
                    wrapper.eq(PlayerSkill::getPlayerId, assessment.getPlayerId())
                          .eq(PlayerSkill::getItemId, item.getItemId());
                    PlayerSkill existingSkill = playerSkillMapper.selectOne(wrapper);

                    if (existingSkill != null) {
                        // Update existing record
                        playerSkill.setChangeId(existingSkill.getChangeId());
                        playerSkillMapper.updateById(playerSkill);
                    } else {
                        // Insert new record
                        playerSkillMapper.insert(playerSkill);
                    }
                }
            }
            return true;
        } catch (Exception e) {
            throw new RuntimeException("Failed to assess player skills: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public boolean createPlayer(Player player) {
        return playerMapper.insert(player) > 0;
    }

    @Override
    @Transactional
    public boolean updatePlayer(Long playerId, Player player) {
        Player existing = playerMapper.selectById(playerId);
        if (existing == null) {
            return false;
        }
        player.setId(playerId);
        return playerMapper.updateById(player) > 0;
    }

    @Override
    @Transactional
    public boolean deletePlayer(Long playerId) {
        return playerMapper.deleteById(playerId) > 0;
    }
}