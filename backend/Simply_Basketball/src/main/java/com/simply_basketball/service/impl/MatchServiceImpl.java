package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.simply_basketball.dto.MatchListDTO;
import com.simply_basketball.dto.MatchDetailDTO;
import com.simply_basketball.entity.Match;
import com.simply_basketball.entity.Team;
import com.simply_basketball.mapper.MatchMapper;
import com.simply_basketball.mapper.TeamMapper;
import com.simply_basketball.service.MatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * Match Service Implementation
 */
@Service
@RequiredArgsConstructor
public class MatchServiceImpl implements MatchService {

    private final MatchMapper matchMapper;
    private final TeamMapper teamMapper;

    @Override
    public List<MatchListDTO> getMatchList(Integer page, Integer size) {
        // Create pagination object
        Page<Match> matchPage = new Page<>(page != null ? page : 1, size != null ? size : 10);

        // Query match list
        // Create query conditions
        LambdaQueryWrapper<Match> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Match::getGameDate, Match::getKickoffTime);
        
        Page<Match> matches = matchMapper.selectPage(matchPage, wrapper);
        
        // Convert to DTO
        List<MatchListDTO> matchListDTOs = new ArrayList<>();
        long displayId = 1; // Used to generate display IDs
        
        for (Match match : matches.getRecords()) {
            MatchListDTO dto = new MatchListDTO();
            
            // Set display ID
            dto.setId(displayId++);
            
            // Set date
            if (match.getGameDate() != null) {
                dto.setDate(match.getGameDate().toString());
            }
            
            // Set home team info
            Team homeTeam = teamMapper.selectById(match.getTeamId());
            if (homeTeam != null) {
                MatchListDTO.TeamDTO homeTeamDTO = new MatchListDTO.TeamDTO();
                homeTeamDTO.setId(homeTeam.getTeamId());
                homeTeamDTO.setName(homeTeam.getTeamName());
                dto.setHomeTeam(homeTeamDTO);
            }
            
            // Set away team info
            MatchListDTO.TeamDTO awayTeamDTO = new MatchListDTO.TeamDTO();
            awayTeamDTO.setName(match.getOpponentName());
            dto.setAwayTeam(awayTeamDTO);
            
            // Set score
            dto.setScore(match.getTotalScore());
            
            // Set status
            dto.setStatus(match.getResult().getCode());
            dto.setStatusText(match.getResult().getDescription());
            
            // Set home/away image
            dto.setImage(match.getLocation().getCode());
            
            matchListDTOs.add(dto);
        }
        
        return matchListDTOs;
    }

    @Override
    public MatchDetailDTO getMatchDetail(Long id) {
        // Create query conditions, order by date and time descending
        LambdaQueryWrapper<Match> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Match::getGameDate, Match::getKickoffTime);
        
        // Query all matches
        List<Match> allMatches = matchMapper.selectList(wrapper);
        
        // Find corresponding match by frontend ID
        if (id <= 0 || id > allMatches.size()) {
            return null;
        }
        
        // Get match by index (subtract 1 because ID starts from 1)
        Match match = allMatches.get(id.intValue() - 1);
        
        // Convert to DTO
        MatchDetailDTO dto = new MatchDetailDTO();
        dto.setId(id);
        
        // Set home team info
        Team homeTeam = teamMapper.selectById(match.getTeamId());
        if (homeTeam != null) {
            dto.setHomeTeam(homeTeam.getTeamName());
        }
        
        // Set away team info
        dto.setAwayTeam(match.getOpponentName());
        
        // Set first half info
        MatchDetailDTO.HalfDetailDTO firstHalf = new MatchDetailDTO.HalfDetailDTO();
            if (StringUtils.hasText(match.getFirstHalfScore())) {
                String[] scores = match.getFirstHalfScore().split("-");
                if (scores.length == 2) {
                    firstHalf.setHomeScore(Integer.parseInt(scores[0].trim()));
                    firstHalf.setAwayScore(Integer.parseInt(scores[1].trim()));
                } else {
                    firstHalf.setHomeScore(0);
                    firstHalf.setAwayScore(0);
                }
            } else {
                firstHalf.setHomeScore(0);
                firstHalf.setAwayScore(0);
            }
        
        // Set first half events - use original content directly
        List<MatchDetailDTO.EventDTO> firstHalfEvents = new ArrayList<>();
        if (StringUtils.hasText(match.getFirstHalfDetails())) {
            MatchDetailDTO.EventDTO event = new MatchDetailDTO.EventDTO();
            event.setEvent(match.getFirstHalfDetails());
            firstHalfEvents.add(event);
        }
        firstHalf.setEvents(firstHalfEvents);
        dto.setFirstHalf(firstHalf);
        
        // Set second half info
        MatchDetailDTO.HalfDetailDTO secondHalf = new MatchDetailDTO.HalfDetailDTO();
            if (StringUtils.hasText(match.getSecondHalfScore())) {
                String[] scores = match.getSecondHalfScore().split("-");
                if (scores.length == 2) {
                    secondHalf.setHomeScore(Integer.parseInt(scores[0].trim()));
                    secondHalf.setAwayScore(Integer.parseInt(scores[1].trim()));
                } else {
                    secondHalf.setHomeScore(0);
                    secondHalf.setAwayScore(0);
                }
            } else {
                secondHalf.setHomeScore(0);
                secondHalf.setAwayScore(0);
            }
        
        // Set second half events - use original content directly
        List<MatchDetailDTO.EventDTO> secondHalfEvents = new ArrayList<>();
        if (StringUtils.hasText(match.getSecondHalfDetails())) {
            MatchDetailDTO.EventDTO event = new MatchDetailDTO.EventDTO();
            event.setEvent(match.getSecondHalfDetails());
            secondHalfEvents.add(event);
        }
        secondHalf.setEvents(secondHalfEvents);
        dto.setSecondHalf(secondHalf);
        
        return dto;
    }

    @Override
    @Transactional
    public boolean createMatch(Match match) {
        // Verify if team exists
        Team team = teamMapper.selectById(match.getTeamId());
        if (team == null) {
            return false;
        }
        
        // Insert match record
        return matchMapper.insert(match) > 0;
    }

    @Override
    @Transactional
    public boolean updateMatch(Long matchId, Match match) {
        Match existing = matchMapper.selectById(matchId);
        if (existing == null) {
            return false;
        }
        match.setMatchId(matchId);
        return matchMapper.updateById(match) > 0;
    }

    @Override
    @Transactional
    public boolean deleteMatch(Long id) {
        // Create query conditions, order by date and time descending
        LambdaQueryWrapper<Match> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Match::getGameDate, Match::getKickoffTime);
        
        // Query all matches
        List<Match> allMatches = matchMapper.selectList(wrapper);
        
        // Find corresponding match by frontend ID
        if (id <= 0 || id > allMatches.size()) {
            return false;
        }
        
        // Get match by index (subtract 1 because ID starts from 1)
        Match match = allMatches.get(id.intValue() - 1);
        
        // Delete the found match record
        return matchMapper.deleteById(match.getMatchId()) > 0;
    }

    @Override
    @Transactional
    public boolean deleteMatchByMatchId(Long matchId) {
        return matchMapper.deleteById(matchId) > 0;
    }
}