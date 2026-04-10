package com.simply_basketball.service;

import com.simply_basketball.entity.Team;
import com.simply_basketball.dto.TeamDTO;
import java.util.List;

/**
 * Team Service Interface
 */
public interface TeamService {
    
    /**
     * Get all teams list with statistics
     * @return List of teams with stats
     */
    List<TeamDTO> getAllTeamsWithStats();
    
    /**
     * Get all teams list
     * @return List of teams
     */
    List<Team> getAllTeams();
    
    /**
     * Get team by ID
     * @param teamId Team ID
     * @return Team information
     */
    Team getTeamById(Integer teamId);

    /**
     * Create team
     */
    boolean createTeam(Team team);

    /**
     * Update team
     */
    boolean updateTeam(Integer teamId, Team team);

    /**
     * Delete team
     */
    boolean deleteTeam(Integer teamId);
}