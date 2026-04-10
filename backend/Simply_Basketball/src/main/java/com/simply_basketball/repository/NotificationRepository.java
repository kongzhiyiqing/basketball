package com.simply_basketball.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.simply_basketball.entity.Notification;
import org.apache.ibatis.annotations.Mapper;
 
@Mapper
public interface NotificationRepository extends BaseMapper<Notification> {
} 