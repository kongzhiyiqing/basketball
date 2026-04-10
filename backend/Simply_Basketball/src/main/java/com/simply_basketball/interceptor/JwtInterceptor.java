package com.simply_basketball.interceptor;

import com.simply_basketball.utils.SecurityUtils;
import com.simply_basketball.utils.UserContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * JWT Interceptor
 */
public class JwtInterceptor implements HandlerInterceptor {

    private boolean isPublicGetEndpoint(HttpServletRequest request) {
        if (!"GET".equalsIgnoreCase(request.getMethod())) {
            return false;
        }
        String uri = request.getRequestURI();
        String normalizedUri = uri.startsWith("/api") ? uri.substring(4) : uri;

        if ("/teams".equals(uri) || "/teams".equals(normalizedUri)) {
            return true;
        }
        if (uri.startsWith("/teams/") || normalizedUri.startsWith("/teams/")) {
            return true;
        }
        if ("/players".equals(uri) || "/players".equals(normalizedUri)) {
            return true;
        }
        if (uri.startsWith("/players/") || normalizedUri.startsWith("/players/")) {
            return true;
        }
        if (uri.startsWith("/coaches/team/") || normalizedUri.startsWith("/coaches/team/")) {
            return true;
        }
        if ("/matches".equals(uri) || "/matches".equals(normalizedUri)) {
            return true;
        }
        return uri.startsWith("/matches/data/") || normalizedUri.startsWith("/matches/data/");
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        // Get token from request header
        String token = request.getHeader("Authorization");

        // Skip token validation for login or register requests
        String requestURI = request.getRequestURI();
        if (requestURI.contains("/login") || requestURI.contains("/register")) {
            return true;
        }

        // Allow anonymous read-only access for public resources.
        if (isPublicGetEndpoint(request)) {
            return true;
        }

        // Validate token
        if (!StringUtils.hasText(token)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }

        // Remove Bearer prefix
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        // Validate token and get user info
        try {
            if (!SecurityUtils.validateToken(token)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return false;
            }

            // Get user ID and role then store in ThreadLocal
            Long userId = SecurityUtils.getUserIdFromToken(token);
            String role = SecurityUtils.getRoleFromToken(token);
            UserContext.setUserId(userId);
            UserContext.setUserRole(role);

            return true;
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        // Clean up ThreadLocal
        UserContext.clear();
    }
}