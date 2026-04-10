package com.simply_basketball.config;

import com.simply_basketball.interceptor.JwtInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new JwtInterceptor())
                .addPathPatterns("/**")
                .excludePathPatterns(
                    "/user/login",      // Exclude login endpoint
                    "/user/register",   // Exclude register endpoint
                    "/matches",
                    "/matches/data/**",      // Exclude all matches related endpoints
                    "/error"
                );
    }
}