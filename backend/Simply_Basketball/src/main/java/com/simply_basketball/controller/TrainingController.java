package com.simply_basketball.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.common.Result;
import com.simply_basketball.entity.Coach;
import com.simply_basketball.entity.Player;
import com.simply_basketball.entity.TrainingSession;
import com.simply_basketball.entity.TrainingAttendance;
import com.simply_basketball.entity.User;
import com.simply_basketball.dto.TrainingSessionDTO;
import com.simply_basketball.dto.TrainingSessionDetailDTO;
import com.simply_basketball.dto.TrainingAttendanceDTO;
import com.simply_basketball.dto.TrainingParticipantDTO;
import com.simply_basketball.dto.TrainingInjuryRecordDTO;
import com.simply_basketball.mapper.CoachMapper;
import com.simply_basketball.mapper.PlayerMapper;
import com.simply_basketball.mapper.UserMapper;
import com.simply_basketball.service.DeletePermissionService;
import com.simply_basketball.service.TrainingService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Training Controller
 */
@RestController
@RequestMapping("/trainings")
@RequiredArgsConstructor
public class TrainingController {

    private final TrainingService trainingService;
    private final DeletePermissionService deletePermissionService;
    private final CoachMapper coachMapper;
    private final PlayerMapper playerMapper;
    private final UserMapper userMapper;

    private boolean canManageTrainings() {
        return deletePermissionService.canManageTrainings();
    }

    private boolean isPlayerRole() {
        return deletePermissionService.isPlayer();
    }

    /**
     * Get current user ID, throw exception if not logged in
     */
    private Long getCurrentUserId() {
        Long userId = deletePermissionService.getCurrentUserId();
        if (userId == null) {
            throw new RuntimeException("User not logged in");
        }
        return userId;
    }

    private Long getCurrentPlayerId() {
        Long currentUserId = getCurrentUserId();
        LambdaQueryWrapper<Player> playerQuery = new LambdaQueryWrapper<>();
        playerQuery.eq(Player::getUserId, currentUserId);
        Player player = playerMapper.selectOne(playerQuery);
        if (player == null) {
            throw new RuntimeException("Player profile does not exist for current user");
        }
        return player.getId();
    }

    private Integer getCurrentCoachTeamId() {
        Long currentUserId = getCurrentUserId();
        LambdaQueryWrapper<Coach> coachQuery = new LambdaQueryWrapper<>();
        coachQuery.eq(Coach::getUserId, currentUserId);
        Coach currentCoach = coachMapper.selectOne(coachQuery);
        if (currentCoach == null || currentCoach.getTeamId() == null) {
            throw new RuntimeException("Coach profile/team does not exist for current user");
        }
        return currentCoach.getTeamId();
    }

    private Integer getTeamIdByCoachUserId(Long coachUserId) {
        LambdaQueryWrapper<Coach> coachQuery = new LambdaQueryWrapper<>();
        coachQuery.eq(Coach::getUserId, coachUserId);
        Coach coach = coachMapper.selectOne(coachQuery);
        return coach == null ? null : coach.getTeamId();
    }

    private boolean isTrainingInCurrentCoachTeam(Long trainingId) {
        TrainingSession session = trainingService.getTrainingSessionById(trainingId);
        if (session == null) {
            return false;
        }
        Integer currentTeamId = getCurrentCoachTeamId();
        Integer trainingCoachTeamId = getTeamIdByCoachUserId(session.getCoachId());
        return currentTeamId != null && currentTeamId.equals(trainingCoachTeamId);
    }

    private Set<Long> getCoachUserIdsByTeam(Integer teamId) {
        LambdaQueryWrapper<Coach> coachQuery = new LambdaQueryWrapper<>();
        coachQuery.eq(Coach::getTeamId, teamId);
        List<Coach> coaches = coachMapper.selectList(coachQuery);
        if (coaches == null || coaches.isEmpty()) {
            return Collections.emptySet();
        }
        return coaches.stream().map(Coach::getUserId).collect(Collectors.toCollection(HashSet::new));
    }

    /**
     * Get all training sessions list (including statistics)
     * @return Training sessions list with attendance statistics
     */
    @GetMapping
    public Result<List<TrainingSessionDTO>> getAllTrainingSessions() {
        if (!canManageTrainings()) {
            return Result.error("No permission to view all training sessions");
        }
        Integer currentTeamId = getCurrentCoachTeamId();
        Set<Long> teamCoachUserIds = getCoachUserIdsByTeam(currentTeamId);
        List<TrainingSessionDTO> trainingSessions = trainingService.getAllTrainingSessionsWithStats().stream()
                .filter(session -> teamCoachUserIds.contains(session.getCoachId()))
                .collect(Collectors.toList());
        return Result.success(trainingSessions);
    }

    /**
     * Get training session details (including injury information)
     * @param trainingId Training ID
     * @return Training session details
     */
    @GetMapping("/{trainingId}")
    public Result<TrainingSessionDetailDTO> getTrainingSessionById(@PathVariable Long trainingId) {
        if (!canManageTrainings()) {
            return Result.error("No permission to view training session details");
        }
        if (!isTrainingInCurrentCoachTeam(trainingId)) {
            return Result.error("No permission to view training session outside your team");
        }
        TrainingSessionDetailDTO trainingDetail = trainingService.getTrainingSessionDetail(trainingId);
        if (trainingDetail != null) {
            return Result.success(trainingDetail);
        } else {
            return Result.error("Training session does not exist");
        }
    }

    /**
     * Get training sessions by coach ID
     * @param coachId Coach ID
     * @return Training sessions list
     */
    @GetMapping("/coach/{coachId}")
    public Result<List<TrainingSession>> getTrainingSessionsByCoachId(@PathVariable Long coachId) {
        if (!canManageTrainings()) {
            return Result.error("No permission to view training sessions by coach");
        }
        Integer currentTeamId = getCurrentCoachTeamId();
        Integer targetCoachTeamId = getTeamIdByCoachUserId(coachId);
        if (targetCoachTeamId == null || !targetCoachTeamId.equals(currentTeamId)) {
            return Result.error("No permission to view training sessions of coach outside your team");
        }
        List<TrainingSession> trainingSessions = trainingService.getTrainingSessionsByCoachId(coachId);
        return Result.success(trainingSessions);
    }

    /**
     * Get training sessions of the currently logged-in coach
     * @return Training sessions list
     */
    @GetMapping("/my-sessions")
    public Result<List<TrainingSession>> getMyTrainingSessions() {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        
        // Get current user ID from context
        Long userId = getCurrentUserId();
        List<TrainingSession> trainingSessions = trainingService.getTrainingSessionsByCoachId(userId);
        return Result.success(trainingSessions);
    }

    /**
     * Get training sessions by date range
     * @param startDate Start date
     * @param endDate End date
     * @return Training sessions list
     */
    @GetMapping("/date-range")
    public Result<List<TrainingSession>> getTrainingSessionsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        if (!canManageTrainings()) {
            return Result.error("No permission to view training sessions by date range");
        }
        Integer currentTeamId = getCurrentCoachTeamId();
        Set<Long> teamCoachUserIds = getCoachUserIdsByTeam(currentTeamId);
        List<TrainingSession> trainingSessions = trainingService.getTrainingSessionsByDateRange(startDate, endDate).stream()
                .filter(session -> teamCoachUserIds.contains(session.getCoachId()))
                .collect(Collectors.toList());
        return Result.success(trainingSessions);
    }

    /**
     * Create new training session
     * @param trainingSession Training session information
     * @return Creation result
     */
    @PostMapping("/up_training")
    public Result<Void> createTrainingSession(@RequestBody TrainingSession trainingSession) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        
        // Get current user ID from context and set as coach ID
        Long userId = getCurrentUserId();
        ensureCoachProfileExists(userId);
        trainingSession.setCoachId(userId);
        
        // Default to not cancelled status
        if (trainingSession.getIsCancelled() == null) {
            trainingSession.setIsCancelled(false);
        }
        
        boolean success = trainingService.createTrainingSession(trainingSession);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to create training session");
        }
    }

    private void ensureCoachProfileExists(Long userId) {
        LambdaQueryWrapper<Coach> coachQuery = new LambdaQueryWrapper<>();
        coachQuery.eq(Coach::getUserId, userId);
        Coach existingCoach = coachMapper.selectOne(coachQuery);
        if (existingCoach != null) {
            return;
        }

        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("Current user does not exist");
        }

        Coach coach = new Coach();
        coach.setUserId(userId);
        coach.setCoachName(user.getUsername());
        coach.setHireDate(LocalDate.now());
        coachMapper.insert(coach);
    }

    /**
     * Update training session information
     * @param trainingId Training ID
     * @param trainingSession Training session information
     * @return Update result
     */
    @PutMapping("/{trainingId}")
    public Result<Void> updateTrainingSession(
            @PathVariable Long trainingId,
            @RequestBody TrainingSession trainingSession) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        if (!isTrainingInCurrentCoachTeam(trainingId)) {
            return Result.error("No permission to cancel training session outside your team");
        }
        
        TrainingSession existingSession = trainingService.getTrainingSessionById(trainingId);
        if (existingSession == null) {
            return Result.error("Training session does not exist");
        }
        
        // Set ID to ensure updating the correct record
        trainingSession.setTrainingId(trainingId);
        
        boolean success = trainingService.updateTrainingSession(trainingSession);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to update training session");
        }
    }

    /**
     * Cancel training session
     * @param trainingId Training ID
     * @return Cancellation result
     */
    @PutMapping("/{trainingId}/cancel")
    public Result<Void> cancelTrainingSession(@PathVariable Long trainingId) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        
        boolean success = trainingService.cancelTrainingSession(trainingId);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to cancel training session");
        }
    }

    @DeleteMapping("/{trainingId}")
    public Result<Void> deleteTrainingSession(@PathVariable Long trainingId) {
        if (!canManageTrainings()) {
            return Result.error("No permission to delete training session");
        }
        if (!isTrainingInCurrentCoachTeam(trainingId)) {
            return Result.error("No permission to delete training session outside your team");
        }

        boolean success = trainingService.deleteTrainingSession(trainingId);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to delete training session");
        }
    }

    /**
     * Get player's training attendance records
     * @param playerId Player ID
     * @return Training attendance records list
     */
    @GetMapping("/attendance/player/{playerId}")
    public Result<List<TrainingAttendance>> getPlayerTrainingAttendance(@PathVariable Long playerId) {
        if (!canManageTrainings()) {
            Long currentPlayerId = getCurrentPlayerId();
            if (!currentPlayerId.equals(playerId)) {
                return Result.error("No permission to view this player's attendance");
            }
        }
        List<TrainingAttendance> attendanceRecords = trainingService.getPlayerTrainingAttendance(playerId);
        return Result.success(attendanceRecords);
    }

    /**
     * Get training attendance records of the currently logged-in player
     * @return Training attendance records list
     */
    @GetMapping("/attendance/my-attendance")
    public Result<List<TrainingAttendance>> getMyTrainingAttendance() {
        if (!isPlayerRole()) {
            return Result.error("Access denied: Player role required");
        }
        Long playerId = getCurrentPlayerId();
        List<TrainingAttendance> attendanceRecords = trainingService.getPlayerTrainingAttendance(playerId);
        return Result.success(attendanceRecords);
    }

    /**
     * Record training attendance
     * @param trainingAttendance Training attendance record
     * @return Recording result
     */
    @PostMapping("/attendance")
    public Result<Void> recordTrainingAttendance(@RequestBody TrainingAttendance trainingAttendance) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        
        boolean success = trainingService.recordTrainingAttendance(trainingAttendance);
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to record training attendance");
        }
    }

    /**
     * Batch record training attendance
     * @param trainingAttendances Training attendance records list
     * @return Recording result
     */
    @PostMapping("/attendance/batch")
    public Result<Void> recordTrainingAttendanceBatch(@RequestBody List<TrainingAttendance> trainingAttendances) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        
        boolean success = true;
        for (TrainingAttendance attendance : trainingAttendances) {
            boolean result = trainingService.recordTrainingAttendance(attendance);
            if (!result) {
                success = false;
                break;
            }
        }
        
        if (success) {
            return Result.success();
        } else {
            return Result.error("Failed to batch record training attendance");
        }
    }

    /**
     * Get all attendance records for a specific training session
     * @param trainingId Training ID
     * @return Training attendance records list (including player information)
     */
    @GetMapping("/{trainingId}/attendance")
    public Result<List<TrainingAttendanceDTO>> getTrainingAttendanceByTrainingId(@PathVariable Long trainingId) {
        if (!canManageTrainings()) {
            return Result.error("No permission to view training attendance");
        }
        if (!isTrainingInCurrentCoachTeam(trainingId)) {
            return Result.error("No permission to view training attendance outside your team");
        }
        List<TrainingAttendanceDTO> attendanceRecords = trainingService.getTrainingAttendanceByTrainingId(trainingId);
        return Result.success(attendanceRecords);
    }

    /**
     * Get detailed information of participants in a training session
     * @param trainingId Training ID
     * @return List of participant details
     */
    @GetMapping("/{trainingId}/participants")
    public Result<List<TrainingAttendanceDTO>> getTrainingParticipants(@PathVariable Long trainingId) {
        if (!canManageTrainings()) {
            return Result.error("No permission to view training participants");
        }
        if (!isTrainingInCurrentCoachTeam(trainingId)) {
            return Result.error("No permission to view training participants outside your team");
        }
        List<TrainingAttendanceDTO> participants = trainingService.getTrainingParticipants(trainingId);
        return Result.success(participants);
    }

    /**
     * Record a single training participant
     * @param participant Participant information
     * @return Recording result
     */
    @PostMapping("/participant/record")
    public Result<Void> recordTrainingParticipant(@RequestBody TrainingParticipantDTO participant) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        if (participant.getTrainingId() == null || !isTrainingInCurrentCoachTeam(participant.getTrainingId())) {
            return Result.error("No permission to add participant outside your team training");
        }
        
        try {
            boolean success = trainingService.recordTrainingParticipant(participant);
            if (success) {
                return Result.success();
            } else {
                return Result.error("Failed to record participating player");
            }
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    /**
     * Record an injured player in a training session
     * @param injury Injury record
     * @return Recording result
     */
    @PostMapping("/injury/record")
    public Result<Void> recordTrainingInjury(@RequestBody TrainingInjuryRecordDTO injury) {
        if (!canManageTrainings()) {
            return Result.error("Access denied: Coach role required");
        }
        if (injury.getTrainingId() == null || !isTrainingInCurrentCoachTeam(injury.getTrainingId())) {
            return Result.error("No permission to add injury outside your team training");
        }
        
        try {
            boolean success = trainingService.recordTrainingInjury(injury);
            if (success) {
                return Result.success();
            } else {
                return Result.error("Failed to record injured player");
            }
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}