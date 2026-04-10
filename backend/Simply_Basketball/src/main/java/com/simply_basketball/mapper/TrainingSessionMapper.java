package com.simply_basketball.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.simply_basketball.entity.TrainingSession;
import org.apache.ibatis.annotations.Mapper;

/**
 * Training Session Mapper Interface
 */
@Mapper
public interface TrainingSessionMapper extends BaseMapper<TrainingSession> {
}