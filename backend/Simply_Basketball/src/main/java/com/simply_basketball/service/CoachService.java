package com.simply_basketball.service;

import com.simply_basketball.entity.Coach;
import java.util.List;

public interface CoachService {
    /**
     * Get coaches list by team ID
     * @param teamId Team ID
     * @return List of coaches
     */
    List<Coach> getCoachesByTeamId(Integer teamId);

    /**
     * Get all coaches
     */
    List<Coach> getAllCoaches();

    /**
     * Get coach by ID
     */
    Coach getCoachById(Long coachId);

    /**
     * Create coach
     */
    boolean createCoach(Coach coach);

    /**
     * Update coach
     */
    boolean updateCoach(Long coachId, Coach coach);

    /**
     * Delete coach
     */
    boolean deleteCoach(Long coachId);
}