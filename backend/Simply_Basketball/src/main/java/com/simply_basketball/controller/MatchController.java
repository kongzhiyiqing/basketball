package com.simply_basketball.controller;

import com.simply_basketball.service.MatchService;
import com.simply_basketball.dto.MatchListDTO;
import com.simply_basketball.dto.MatchDetailDTO;
import com.simply_basketball.entity.Match;
import com.simply_basketball.common.Result;
import com.simply_basketball.service.DeletePermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Match Controller
 */
@RestController
@RequestMapping("/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;
    private final DeletePermissionService deletePermissionService;

    @GetMapping
    public Result<List<MatchListDTO>> getMatchList(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        List<MatchListDTO> matches = matchService.getMatchList(page, size);
        return Result.success(matches);
    }

    @GetMapping("data/{id}")
    public Result<MatchDetailDTO> getMatchDetail(@PathVariable Long id) {
        MatchDetailDTO match = matchService.getMatchDetail(id);
        if (match == null) {
            return Result.error("Match not found");
        }
        return Result.success(match);
    }

    /**
     * Create a new match record
     * @param match Match information
     * @return Creation result
     */
    @PostMapping("/up")
    public Result<Void> createMatch(@RequestBody Match match) {
        if (!deletePermissionService.canManageMatches()) {
            return Result.error("No permission to create match record");
        }

        // Verify required fields
        if (match.getTeamId() == null || match.getOpponentName() == null || 
            match.getLocation() == null || match.getGameDate() == null || 
            match.getKickoffTime() == null) {
            return Result.error("Please fill in all required information");
        }

        boolean success = matchService.createMatch(match);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to create match record");
        }
    }

    /**
     * Delete a match record
     * @param id Match ID
     * @return Deletion result
     */
    @DeleteMapping("/delete/{id}")
    public Result<Void> deleteMatch(@PathVariable Long id) {
        if (!deletePermissionService.canManageMatches()) {
            return Result.error("No permission to delete match record");
        }

        boolean success = matchService.deleteMatch(id);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to delete match record");
        }
    }

    @PutMapping("/{matchId}")
    public Result<Void> updateMatch(@PathVariable Long matchId, @RequestBody Match match) {
        if (!deletePermissionService.canManageMatches()) {
            return Result.error("No permission to update match record");
        }

        boolean success = matchService.updateMatch(matchId, match);
        return success ? Result.success() : Result.error("Failed to update match record");
    }

    @DeleteMapping("/{matchId}")
    public Result<Void> deleteMatchByMatchId(@PathVariable Long matchId) {
        if (!deletePermissionService.canManageMatches()) {
            return Result.error("No permission to delete match record");
        }

        boolean success = matchService.deleteMatchByMatchId(matchId);
        return success ? Result.success() : Result.error("Failed to delete match record");
    }
}