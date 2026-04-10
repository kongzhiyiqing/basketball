package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.simply_basketball.entity.TrainingSession;
import com.simply_basketball.entity.TrainingAttendance;
import com.simply_basketball.entity.TrainingInjury;
import com.simply_basketball.entity.Player;
import com.simply_basketball.dto.TrainingSessionDTO;
import com.simply_basketball.dto.TrainingSessionDetailDTO;
import com.simply_basketball.dto.TrainingAttendanceDTO;
import com.simply_basketball.dto.TrainingInjuryDTO;
import com.simply_basketball.entity.enums.AttendanceStatus;
import com.simply_basketball.mapper.TrainingSessionMapper;
import com.simply_basketball.mapper.TrainingAttendanceMapper;
import com.simply_basketball.mapper.TrainingInjuryMapper;
import com.simply_basketball.mapper.PlayerMapper;
import com.simply_basketball.service.TrainingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.simply_basketball.dto.TrainingParticipantDTO;
import com.simply_basketball.dto.TrainingInjuryRecordDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

/**
 * Training service implementation class
 */
@Service
@RequiredArgsConstructor
public class TrainingServiceImpl implements TrainingService {

    private final TrainingSessionMapper trainingSessionMapper;
    private final TrainingAttendanceMapper trainingAttendanceMapper;
    private final TrainingInjuryMapper trainingInjuryMapper;
    private final PlayerMapper playerMapper;

    @Override
    public List<TrainingSessionDTO> getAllTrainingSessionsWithStats() {
        // 1. Get all training sessions
        List<TrainingSession> trainingSessions = getAllTrainingSessions();
        
        // 2. Get IDs of all training sessions
        List<Long> trainingIds = trainingSessions.stream()
                .map(TrainingSession::getTrainingId)
                .collect(Collectors.toList());
        
        // 3. Batch query all related attendance records
        LambdaQueryWrapper<TrainingAttendance> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.in(TrainingAttendance::getTrainingId, trainingIds);
        List<TrainingAttendance> allAttendances = trainingAttendanceMapper.selectList(queryWrapper);
        
        // 4. Group attendance statistics by training session ID
        Map<Long, List<TrainingAttendance>> attendanceMap = allAttendances.stream()
                .collect(Collectors.groupingBy(TrainingAttendance::getTrainingId));
        
        // 5. Convert to DTO and add statistics
        return trainingSessions.stream()
                .map(session -> {
                    TrainingSessionDTO dto = TrainingSessionDTO.fromEntity(session);
                    
                    // Get all attendance records for current training session
                    List<TrainingAttendance> attendances = attendanceMap.getOrDefault(session.getTrainingId(), List.of());
                    
                    // Set total participants count
                    dto.setTotalParticipants(attendances.size());
                    
                    // Count attendance status
                    int present = 0;
                    int absent = 0;
                    int late = 0;
                    
                    for (TrainingAttendance attendance : attendances) {
                        switch (attendance.getAttendanceStatus()) {
                            case PRESENT:
                                present++;
                                break;
                            case ABSENT:
                                absent++;
                                break;
                            case LATE:
                                late++;
                                break;
                            case PLANNED:
                                break;
                        }
                    }
                    
                    // Set attendance status string (format: present/absent/late)
                    dto.setAttendanceStatus(String.format("%d/%d/%d", present, absent, late));
                    
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<TrainingSession> getAllTrainingSessions() {
        LambdaQueryWrapper<TrainingSession> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.orderByDesc(TrainingSession::getTrainingDate);
        return trainingSessionMapper.selectList(queryWrapper);
    }

    @Override
    public TrainingSession getTrainingSessionById(Long trainingId) {
        return trainingSessionMapper.selectById(trainingId);
    }

    @Override
    public List<TrainingSession> getTrainingSessionsByCoachId(Long coachId) {
        LambdaQueryWrapper<TrainingSession> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TrainingSession::getCoachId, coachId);
        queryWrapper.orderByDesc(TrainingSession::getTrainingDate);
        return trainingSessionMapper.selectList(queryWrapper);
    }

    @Override
    public List<TrainingSession> getTrainingSessionsByDateRange(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<TrainingSession> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.ge(TrainingSession::getTrainingDate, startDate);
        queryWrapper.le(TrainingSession::getTrainingDate, endDate);
        queryWrapper.orderByDesc(TrainingSession::getTrainingDate);
        return trainingSessionMapper.selectList(queryWrapper);
    }

    @Override
    @Transactional
    public boolean createTrainingSession(TrainingSession trainingSession) {
        return trainingSessionMapper.insert(trainingSession) > 0;
    }

    @Override
    @Transactional
    public boolean updateTrainingSession(TrainingSession trainingSession) {
        return trainingSessionMapper.updateById(trainingSession) > 0;
    }

    @Override
    @Transactional
    public boolean cancelTrainingSession(Long trainingId) {
        TrainingSession trainingSession = trainingSessionMapper.selectById(trainingId);
        if (trainingSession != null) {
            trainingSession.setIsCancelled(true);
            return trainingSessionMapper.updateById(trainingSession) > 0;
        }
        return false;
    }

    @Override
    @Transactional
    public boolean deleteTrainingSession(Long trainingId) {
        return trainingSessionMapper.deleteById(trainingId) > 0;
    }

    @Override
    public List<TrainingAttendance> getPlayerTrainingAttendance(Long playerId) {
        LambdaQueryWrapper<TrainingAttendance> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TrainingAttendance::getPlayerId, playerId);
        return trainingAttendanceMapper.selectList(queryWrapper);
    }

    @Override
    @Transactional
    public boolean recordTrainingAttendance(TrainingAttendance trainingAttendance) {
        // Check if record already exists
        LambdaQueryWrapper<TrainingAttendance> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TrainingAttendance::getTrainingId, trainingAttendance.getTrainingId());
        queryWrapper.eq(TrainingAttendance::getPlayerId, trainingAttendance.getPlayerId());
        TrainingAttendance existingRecord = trainingAttendanceMapper.selectOne(queryWrapper);
        
        if (existingRecord != null) {
            // Update existing record
            trainingAttendance.setAttendanceId(existingRecord.getAttendanceId());
            return trainingAttendanceMapper.updateById(trainingAttendance) > 0;
        } else {
            // Create new record
            return trainingAttendanceMapper.insert(trainingAttendance) > 0;
        }
    }

    @Override
    public List<TrainingAttendanceDTO> getTrainingAttendanceByTrainingId(Long trainingId) {
        // 1. Get all attendance records for the training session
        LambdaQueryWrapper<TrainingAttendance> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TrainingAttendance::getTrainingId, trainingId);
        List<TrainingAttendance> attendances = trainingAttendanceMapper.selectList(queryWrapper);
        
        // Return empty list if no attendance records
        if (attendances.isEmpty()) {
            return List.of();
        }
        
        // 2. Get all related player IDs
        List<Long> playerIds = attendances.stream()
                .map(TrainingAttendance::getPlayerId)
                .collect(Collectors.toList());
        
        // 3. Batch query player information
        LambdaQueryWrapper<Player> playerQueryWrapper = new LambdaQueryWrapper<>();
        playerQueryWrapper.in(Player::getId, playerIds);
        List<Player> players = playerMapper.selectList(playerQueryWrapper);
        
        // 4. Create mapping from player ID to player info
        Map<Long, Player> playerMap = players.stream()
                .collect(Collectors.toMap(Player::getId, player -> player));
        
        // 5. Convert to DTO
        return attendances.stream()
                .map(attendance -> {
                    TrainingAttendanceDTO dto = new TrainingAttendanceDTO();
                    dto.setAttendanceId(attendance.getAttendanceId());
                    dto.setPlayerId(attendance.getPlayerId());
                    dto.setAttendanceStatus(attendance.getAttendanceStatus());
                    dto.setPerformanceRating(attendance.getPerformanceRating());
                    
                    // Set player name
                    Player player = playerMap.get(attendance.getPlayerId());
                    if (player != null) {
                        dto.setPlayerName(player.getPlayerName());
                    }
                    
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<TrainingAttendanceDTO> getTrainingParticipants(Long trainingId) {
        // 1. Get all attendance records for the training session
        LambdaQueryWrapper<TrainingAttendance> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TrainingAttendance::getTrainingId, trainingId);
        List<TrainingAttendance> attendances = trainingAttendanceMapper.selectList(queryWrapper);
        
        // Return empty list if no attendance records
        if (attendances.isEmpty()) {
            return List.of();
        }
        
        // 2. Get all related player IDs
        List<Long> playerIds = attendances.stream()
                .map(TrainingAttendance::getPlayerId)
                .collect(Collectors.toList());
        
        // 3. Batch query player information
        LambdaQueryWrapper<Player> playerQueryWrapper = new LambdaQueryWrapper<>();
        playerQueryWrapper.in(Player::getId, playerIds);
        List<Player> players = playerMapper.selectList(playerQueryWrapper);
        
        // 4. Create mapping from player ID to player info
        Map<Long, Player> playerMap = players.stream()
                .collect(Collectors.toMap(Player::getId, player -> player));
        
        // 5. Convert to DTO
        return attendances.stream()
                .map(attendance -> {
                    TrainingAttendanceDTO dto = new TrainingAttendanceDTO();
                    dto.setAttendanceId(attendance.getAttendanceId());
                    dto.setAttendanceStatus(attendance.getAttendanceStatus());
                    dto.setPerformanceRating(attendance.getPerformanceRating());
                    
                    // Set basic player information
                    Player player = playerMap.get(attendance.getPlayerId());
                    if (player != null) {
                        dto.setPlayerId(player.getId());
                        dto.setPlayerName(player.getPlayerName());
                    }
                    
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public TrainingSessionDetailDTO getTrainingSessionDetail(Long trainingId) {
        // 1. Create base DTO
        TrainingSessionDetailDTO detailDTO = TrainingSessionDetailDTO.fromTrainingSession(trainingId);
        
        // 2. Get injury information
        LambdaQueryWrapper<TrainingInjury> injuryQueryWrapper = new LambdaQueryWrapper<>();
        injuryQueryWrapper.eq(TrainingInjury::getTrainingId, trainingId);
        List<TrainingInjury> injuries = trainingInjuryMapper.selectList(injuryQueryWrapper);
        
        // If there are injury records, get related player information
        List<Long> injuredPlayerIds = injuries.stream()
                .map(TrainingInjury::getPlayerId)
                .collect(Collectors.toList());
        
        final Map<Long, Player> playerMap;
        if (!injuredPlayerIds.isEmpty()) {
            LambdaQueryWrapper<Player> playerQueryWrapper = new LambdaQueryWrapper<>();
            playerQueryWrapper.in(Player::getId, injuredPlayerIds);
            List<Player> players = playerMapper.selectList(playerQueryWrapper);
            playerMap = players.stream()
                    .collect(Collectors.toMap(Player::getId, player -> player));
        } else {
            playerMap = new HashMap<>();
        }
        
        // 3. Convert injury information to DTO
        List<TrainingInjuryDTO> injuryDTOs = injuries.stream()
                .map(injury -> {
                    TrainingInjuryDTO dto = new TrainingInjuryDTO();
                    dto.setInjuryId(injury.getInjuryId());
                    dto.setPlayerId(injury.getPlayerId());
                    dto.setInjuryDescription(injury.getInjuryDescription());
                    dto.setSeverity(injury.getSeverity());
                    
                    // Set player name
                    Player player = playerMap.get(injury.getPlayerId());
                    if (player != null) {
                        dto.setPlayerName(player.getPlayerName());
                    }
                    
                    return dto;
                })
                .collect(Collectors.toList());
        
        detailDTO.setInjuries(injuryDTOs);
        
        return detailDTO;
    }

    @Override
    @Transactional
    public boolean recordTrainingParticipant(TrainingParticipantDTO participant) {
        // 1. Verify training session exists
        TrainingSession trainingSession = trainingSessionMapper.selectById(participant.getTrainingId());
        if (trainingSession == null) {
            throw new RuntimeException("Training session does not exist");
        }

        // 2. Verify player exists
        Player player = playerMapper.selectById(participant.getPlayerId());
        if (player == null) {
            throw new RuntimeException("Player does not exist");
        }

        // 3. Create or update attendance record
        TrainingAttendance attendance = new TrainingAttendance();
        attendance.setTrainingId(participant.getTrainingId());
        attendance.setPlayerId(participant.getPlayerId());
        attendance.setAttendanceStatus(AttendanceStatus.PRESENT); // Default to present

        // Check if record already exists
        LambdaQueryWrapper<TrainingAttendance> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(TrainingAttendance::getTrainingId, participant.getTrainingId());
        queryWrapper.eq(TrainingAttendance::getPlayerId, participant.getPlayerId());
        TrainingAttendance existingRecord = trainingAttendanceMapper.selectOne(queryWrapper);

        if (existingRecord != null) {
            attendance.setAttendanceId(existingRecord.getAttendanceId());
            return trainingAttendanceMapper.updateById(attendance) > 0;
        } else {
            return trainingAttendanceMapper.insert(attendance) > 0;
        }
    }

    @Override
    @Transactional
    public boolean recordTrainingInjury(TrainingInjuryRecordDTO injury) {
        // 1. Verify training session exists
        TrainingSession trainingSession = trainingSessionMapper.selectById(injury.getTrainingId());
        if (trainingSession == null) {
            throw new RuntimeException("Training session does not exist");
        }

        // 2. Verify player exists
        Player player = playerMapper.selectById(injury.getPlayerId());
        if (player == null) {
            throw new RuntimeException("Player does not exist");
        }

        // 3. Create injury record
        TrainingInjury trainingInjury = new TrainingInjury();
        trainingInjury.setTrainingId(injury.getTrainingId());
        trainingInjury.setPlayerId(injury.getPlayerId());
        trainingInjury.setInjuryDescription(injury.getInjuryDescription());
        trainingInjury.setSeverity(injury.getSeverity());
        trainingInjury.setFirstAidProvided("Pending"); // Use existing field in entity class
        trainingInjury.setReferredToDoctor(false); // Default to not referred to doctor
        trainingInjury.setFollowUpNotes("To be evaluated"); // Use existing field in entity class

        return trainingInjuryMapper.insert(trainingInjury) > 0;
    }

    // Remove unused batch processing methods
    @Override
    public boolean recordTrainingParticipants(List<TrainingParticipantDTO> participants) {
        throw new UnsupportedOperationException("Batch recording participants not supported");
    }

    @Override
    public boolean recordTrainingInjuries(List<TrainingInjuryRecordDTO> injuries) {
        throw new UnsupportedOperationException("Batch recording injuries not supported");
    }
}