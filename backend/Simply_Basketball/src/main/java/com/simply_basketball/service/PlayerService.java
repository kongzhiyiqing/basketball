package com.simply_basketball.service;

import com.simply_basketball.dto.PlayerDTO;
import com.simply_basketball.dto.PlayerDetailDTO;
import com.simply_basketball.dto.PlayerSkillsForVisitorDTO;
import com.simply_basketball.dto.SkillAssessmentDTO;
import com.simply_basketball.entity.SkillCategory;
import com.simply_basketball.entity.SkillItem;
import com.simply_basketball.entity.Player;
import java.util.List;

public interface PlayerService {
    /**
     * Get players list
     * @param teamId Optional team ID filter parameter
     * @return List of players
     */
    List<PlayerDTO> getPlayers(Integer teamId);

    /**
     * Get player details
     * @param playerId Player ID
     * @return Player details
     */
    PlayerDetailDTO getPlayerDetail(Long playerId);
    
    /**
     * Get player skills information visible to visitors
     * @param playerId Player ID
     * @return Player skills information for visitors
     */
    PlayerSkillsForVisitorDTO getPlayerSkillsForVisitor(Long playerId);

    /**
     * Get all skill categories
     * @return List of skill categories
     */
    List<SkillCategory> getAllSkillCategories();

    /**
     * Get all skill items
     * @param categoryId Optional category ID
     * @return List of skill items
     */
    List<SkillItem> getSkillItems(Long categoryId);

    /**
     * Assess player skills
     * @param assessment Skill assessment information
     * @return Whether the assessment was successful
     */
    boolean assessPlayerSkills(SkillAssessmentDTO assessment);

    /**
     * Create player
     */
    boolean createPlayer(Player player);

    /**
     * Update player
     */
    boolean updatePlayer(Long playerId, Player player);

    /**
     * Delete player
     */
    boolean deletePlayer(Long playerId);
}