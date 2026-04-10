package com.simply_basketball.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.simply_basketball.entity.User;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<User> {
} 