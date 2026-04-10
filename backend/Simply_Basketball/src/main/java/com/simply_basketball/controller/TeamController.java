package com.simply_basketball.controller;

import com.simply_basketball.common.Result;
import com.simply_basketball.entity.Team;
import com.simply_basketball.dto.TeamDTO;
import com.simply_basketball.service.DeletePermissionService;
import com.simply_basketball.service.TeamService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Team Controller
 */
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;
    private final DeletePermissionService deletePermissionService;

    private boolean canDelete() {
        return deletePermissionService.canDelete();
    }

    /**
     * Get all teams list (including statistics)
     * @return Team list
     */
    @GetMapping
    public Result<List<TeamDTO>> getAllTeams() {
        List<TeamDTO> teams = teamService.getAllTeamsWithStats();
        return Result.success(teams);
    }

    /**
     * Get team information by ID
     * @param teamId Team ID
     * @return Team information
     */
    @GetMapping("/{teamId}")
    public Result<Team> getTeamById(@PathVariable Integer teamId) {
        Team team = teamService.getTeamById(teamId);
        if (team != null) {
            return Result.success(team);
        } else {
            return Result.error("Team does not exist");
        }
    }

    @PostMapping
    public Result<Void> createTeam(@RequestBody Team team) {
        boolean success = teamService.createTeam(team);
        return success ? Result.success() : Result.error("Failed to create team");
    }

    @PutMapping("/{teamId}")
    public Result<Void> updateTeam(@PathVariable Integer teamId, @RequestBody Team team) {
        boolean success = teamService.updateTeam(teamId, team);
        return success ? Result.success() : Result.error("Failed to update team");
    }

    @DeleteMapping("/{teamId}")
    public Result<Void> deleteTeam(@PathVariable Integer teamId) {
        if (!canDelete()) {
            return Result.error("No permission to delete team");
        }
        boolean success = teamService.deleteTeam(teamId);
        return success ? Result.success() : Result.error("Failed to delete team");
    }
}