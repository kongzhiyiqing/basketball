package com.simply_basketball.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.simply_basketball.entity.Team;
import org.apache.ibatis.annotations.Mapper;

/**
 * Team Mapper Interface
 */
@Mapper
public interface TeamMapper extends BaseMapper<Team> {
}