package com.simply_basketball.service;

import com.simply_basketball.dto.MatchListDTO;
import com.simply_basketball.dto.MatchDetailDTO;
import com.simply_basketball.entity.Match;
import java.util.List;

/**
 * Match Service Interface
 */
public interface MatchService {
    
    /**
     * Get matches list
     * @param page Page number
     * @param size Page size
     * @return List of matches
     */
    List<MatchListDTO> getMatchList(Integer page, Integer size);
    
    /**
     * Get match details
     * @param id Match ID
     * @return Match details
     */
    MatchDetailDTO getMatchDetail(Long id);
    
    /**
     * Create new match record
     * @param match Match information
     * @return Returns true if creation is successful, otherwise false
     */
    boolean createMatch(Match match);

    /**
     * Update match record
     * @param matchId Match database ID
     * @param match Match info
     * @return update result
     */
    boolean updateMatch(Long matchId, Match match);
    
    /**
     * Delete match record
     * @param matchId Match ID
     * @return Returns true if deletion is successful, otherwise false
     */
    boolean deleteMatch(Long matchId);

    /**
     * Delete match record by real database ID
     * @param matchId Match database ID
     * @return delete result
     */
    boolean deleteMatchByMatchId(Long matchId);
}