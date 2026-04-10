package com.simply_basketball.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.simply_basketball.entity.Match;
import org.apache.ibatis.annotations.Mapper;

/**
 * Match Mapper Interface
 */
@Mapper
public interface MatchMapper extends BaseMapper<Match> {
}