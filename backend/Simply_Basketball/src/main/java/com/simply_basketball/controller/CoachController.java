package com.simply_basketball.controller;

import com.simply_basketball.common.Result;
import com.simply_basketball.entity.Coach;
import com.simply_basketball.service.CoachService;
import com.simply_basketball.service.DeletePermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/coaches")
@CrossOrigin
public class CoachController {

    @Autowired
    private CoachService coachService;

    @Autowired
    private DeletePermissionService deletePermissionService;

    private boolean canDelete() {
        return deletePermissionService.canDelete();
    }

    /**
     * Get the list of coaches by team ID
     * @param teamId Team ID
     * @return List of coaches
     */
    @GetMapping("/team/{teamId}")
    public Result<List<Coach>> getCoachesByTeamId(@PathVariable Integer teamId) {
        try {
            List<Coach> coaches = coachService.getCoachesByTeamId(teamId);
            return Result.success(coaches);
        } catch (Exception e) {
            return Result.error("Failed to get coach list: " + e.getMessage());
        }
    }

    @GetMapping
    public Result<List<Coach>> getAllCoaches() {
        try {
            return Result.success(coachService.getAllCoaches());
        } catch (Exception e) {
            return Result.error("Failed to get coach list: " + e.getMessage());
        }
    }

    @GetMapping("/{coachId}")
    public Result<Coach> getCoachById(@PathVariable Long coachId) {
        Coach coach = coachService.getCoachById(coachId);
        if (coach == null) {
            return Result.error("Coach does not exist");
        }
        return Result.success(coach);
    }

    @PostMapping
    public Result<Void> createCoach(@RequestBody Coach coach) {
        if (!deletePermissionService.canManagePlayersAndCoaches()) {
            return Result.error("No permission to create coach");
        }
        boolean success = coachService.createCoach(coach);
        return success ? Result.success() : Result.error("Failed to create coach");
    }

    @PutMapping("/{coachId}")
    public Result<Void> updateCoach(@PathVariable Long coachId, @RequestBody Coach coach) {
        if (!deletePermissionService.canManagePlayersAndCoaches()) {
            return Result.error("No permission to update coach");
        }
        boolean success = coachService.updateCoach(coachId, coach);
        return success ? Result.success() : Result.error("Failed to update coach");
    }

    @DeleteMapping("/{coachId}")
    public Result<Void> deleteCoach(@PathVariable Long coachId) {
        if (!canDelete()) {
            return Result.error("No permission to delete coach");
        }
        boolean success = coachService.deleteCoach(coachId);
        return success ? Result.success() : Result.error("Failed to delete coach");
    }
}