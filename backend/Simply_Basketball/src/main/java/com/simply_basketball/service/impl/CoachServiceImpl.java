package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.entity.Coach;
import com.simply_basketball.mapper.CoachMapper;
import com.simply_basketball.service.CoachService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CoachServiceImpl implements CoachService {

    @Autowired
    private CoachMapper coachMapper;

    @Override
    public List<Coach> getCoachesByTeamId(Integer teamId) {
        LambdaQueryWrapper<Coach> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Coach::getTeamId, teamId);
        return coachMapper.selectList(queryWrapper);
    }

    @Override
    public List<Coach> getAllCoaches() {
        return coachMapper.selectList(null);
    }

    @Override
    public Coach getCoachById(Long coachId) {
        return coachMapper.selectById(coachId);
    }

    @Override
    @Transactional
    public boolean createCoach(Coach coach) {
        return coachMapper.insert(coach) > 0;
    }

    @Override
    @Transactional
    public boolean updateCoach(Long coachId, Coach coach) {
        Coach existing = coachMapper.selectById(coachId);
        if (existing == null) {
            return false;
        }
        coach.setId(coachId);
        return coachMapper.updateById(coach) > 0;
    }

    @Override
    @Transactional
    public boolean deleteCoach(Long coachId) {
        return coachMapper.deleteById(coachId) > 0;
    }
} 