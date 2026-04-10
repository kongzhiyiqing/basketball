package com.simply_basketball.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.dto.PlayerDTO;
import com.simply_basketball.dto.PlayerDetailDTO;
import com.simply_basketball.dto.PlayerSkillsForVisitorDTO;
import com.simply_basketball.dto.SkillAssessmentDTO;
import com.simply_basketball.entity.Coach;
import com.simply_basketball.entity.Player;
import com.simply_basketball.mapper.CoachMapper;
import com.simply_basketball.service.DeletePermissionService;
import com.simply_basketball.service.PlayerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/players")
public class PlayerController {

    @Autowired
    private PlayerService playerService;

    @Autowired
    private DeletePermissionService deletePermissionService;

    @Autowired
    private CoachMapper coachMapper;

    private boolean canDelete() {
        return deletePermissionService.canDelete();
    }

    /**
     * Get the list of players
     * @param teamId Optional team ID filter parameter
     * @return List of players
     */
    @GetMapping
    public List<PlayerDTO> getPlayers(@RequestParam(required = false) Integer teamId) {
        // Coach can only view players in own managed team
        if (deletePermissionService.isCoach()) {
            Long currentUserId = deletePermissionService.getCurrentUserId();
            if (currentUserId == null) {
                return List.of();
            }
            LambdaQueryWrapper<Coach> coachQuery = new LambdaQueryWrapper<>();
            coachQuery.eq(Coach::getUserId, currentUserId);
            Coach coach = coachMapper.selectOne(coachQuery);
            if (coach == null || coach.getTeamId() == null) {
                return List.of();
            }
            return playerService.getPlayers(coach.getTeamId());
        }

        return playerService.getPlayers(teamId);
    }

    /**
     * Get player details
     * @param playerId Player ID
     * @return Player detailed information
     */
    @GetMapping("/{playerId}")
    public PlayerDetailDTO getPlayerDetail(@PathVariable Long playerId) {
        return playerService.getPlayerDetail(playerId);
    }
    
    /**
     * Get player skills visible to visitors
     * @param playerId Player ID
     * @return Player skills information visible to visitors
     */
    @GetMapping("/skills/{playerId}")
    public PlayerSkillsForVisitorDTO getPlayerSkillsForVisitor(@PathVariable Long playerId) {
        return playerService.getPlayerSkillsForVisitor(playerId);
    }

    /**
     * Assess player skills
     * @param assessment Skill assessment information
     * @return Whether the assessment was successful
     */
    @PostMapping("/skills/assess")
    public boolean assessPlayerSkills(@RequestBody SkillAssessmentDTO assessment) {
        return playerService.assessPlayerSkills(assessment);
    }

    @PostMapping
    public boolean createPlayer(@RequestBody Player player) {
        if (!deletePermissionService.canManagePlayersAndCoaches()) {
            return false;
        }
        return playerService.createPlayer(player);
    }

    @PutMapping("/{playerId}")
    public boolean updatePlayer(@PathVariable Long playerId, @RequestBody Player player) {
        if (!deletePermissionService.canManagePlayersAndCoaches()) {
            return false;
        }
        return playerService.updatePlayer(playerId, player);
    }

    @DeleteMapping("/{playerId}")
    public boolean deletePlayer(@PathVariable Long playerId) {
        if (!canDelete()) {
            return false;
        }
        return playerService.deletePlayer(playerId);
    }
}