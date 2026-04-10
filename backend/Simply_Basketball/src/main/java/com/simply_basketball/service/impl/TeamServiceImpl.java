package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.dto.TeamDTO;
import com.simply_basketball.entity.Team;
import com.simply_basketball.entity.Player;
import com.simply_basketball.entity.Match;
import com.simply_basketball.mapper.TeamMapper;
import com.simply_basketball.mapper.PlayerMapper;
import com.simply_basketball.mapper.MatchMapper;
import com.simply_basketball.service.TeamService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Team service implementation class
 */
@Service
@RequiredArgsConstructor
public class TeamServiceImpl implements TeamService {

    private final TeamMapper teamMapper;
    private final PlayerMapper playerMapper;
    private final MatchMapper matchMapper;

    @Override
    public List<TeamDTO> getAllTeamsWithStats() {
        // Get all teams
        List<Team> teams = getAllTeams();
        
        // Convert to DTO and add statistics
        return teams.stream().map(team -> {
            TeamDTO dto = new TeamDTO();
            // Copy basic info
            BeanUtils.copyProperties(team, dto);
            
            // Query total players
            LambdaQueryWrapper<Player> playerWrapper = new LambdaQueryWrapper<>();
            playerWrapper.eq(Player::getTeamId, team.getTeamId());
            dto.setTotalPlayers(playerMapper.selectCount(playerWrapper).intValue());
            
            // Query total matches
            LambdaQueryWrapper<Match> matchWrapper = new LambdaQueryWrapper<>();
            matchWrapper.eq(Match::getTeamId, team.getTeamId());
            dto.setTotalMatches(matchMapper.selectCount(matchWrapper).intValue());
            
            return dto;
        }).collect(Collectors.toList());
    }

    @Override
    public List<Team> getAllTeams() {
        // Create query conditions
        LambdaQueryWrapper<Team> queryWrapper = new LambdaQueryWrapper<>();
        // Can add sorting conditions here, e.g. by team name
        queryWrapper.orderByAsc(Team::getTeamName);
        
        // Query all teams
        return teamMapper.selectList(queryWrapper);
    }

    @Override
    public Team getTeamById(Integer teamId) {
        return teamMapper.selectById(teamId);
    }

    @Override
    @Transactional
    public boolean createTeam(Team team) {
        return teamMapper.insert(team) > 0;
    }

    @Override
    @Transactional
    public boolean updateTeam(Integer teamId, Team team) {
        Team existing = teamMapper.selectById(teamId);
        if (existing == null) {
            return false;
        }
        team.setTeamId(teamId);
        return teamMapper.updateById(team) > 0;
    }

    @Override
    @Transactional
    public boolean deleteTeam(Integer teamId) {
        return teamMapper.deleteById(teamId) > 0;
    }
}