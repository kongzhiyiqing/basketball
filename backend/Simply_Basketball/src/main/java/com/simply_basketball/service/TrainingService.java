package com.simply_basketball.service;

import com.simply_basketball.entity.TrainingSession;
import com.simply_basketball.entity.TrainingAttendance;
import com.simply_basketball.dto.TrainingSessionDTO;
import com.simply_basketball.dto.TrainingSessionDetailDTO;
import com.simply_basketball.dto.TrainingAttendanceDTO;
import com.simply_basketball.dto.TrainingParticipantDTO;
import com.simply_basketball.dto.TrainingInjuryRecordDTO;
import java.time.LocalDate;
import java.util.List;

/**
 * Training Service Interface
 */
public interface TrainingService {
    
    /**
     * Get training session details (including injury information)
     * @param trainingId Training ID
     * @return Training session details
     */
    TrainingSessionDetailDTO getTrainingSessionDetail(Long trainingId);
    
    /**
     * Get detailed information of participants in training session
     * @param trainingId Training ID
     * @return List of participant details
     */
    List<TrainingAttendanceDTO> getTrainingParticipants(Long trainingId);
    
    /**
     * Get all training sessions list (with statistics)
     * @return List of training sessions with statistics
     */
    List<TrainingSessionDTO> getAllTrainingSessionsWithStats();
    
    /**
     * Get all training sessions list
     * @return List of training sessions
     */
    List<TrainingSession> getAllTrainingSessions();
    
    /**
     * Get training session by ID
     * @param trainingId Training ID
     * @return Training session details
     */
    TrainingSession getTrainingSessionById(Long trainingId);
    
    /**
     * Get training sessions by coach ID
     * @param coachId Coach ID
     * @return List of training sessions
     */
    List<TrainingSession> getTrainingSessionsByCoachId(Long coachId);
    
    /**
     * Get training sessions by date range
     * @param startDate Start date
     * @param endDate End date
     * @return List of training sessions
     */
    List<TrainingSession> getTrainingSessionsByDateRange(LocalDate startDate, LocalDate endDate);
    
    /**
     * Create new training session
     * @param trainingSession Training session information
     * @return true if created successfully, false otherwise
     */
    boolean createTrainingSession(TrainingSession trainingSession);
    
    /**
     * Update training session information
     * @param trainingSession Training session information
     * @return true if updated successfully, false otherwise
     */
    boolean updateTrainingSession(TrainingSession trainingSession);
    
    /**
     * Cancel training session
     * @param trainingId Training ID
     * @return true if cancelled successfully, false otherwise
     */
    boolean cancelTrainingSession(Long trainingId);

    /**
     * Delete training session
     * @param trainingId Training ID
     * @return true if deleted successfully, false otherwise
     */
    boolean deleteTrainingSession(Long trainingId);
    
    /**
     * Get player's training attendance records
     * @param playerId Player ID
     * @return List of attendance records
     */
    List<TrainingAttendance> getPlayerTrainingAttendance(Long playerId);
    
    /**
     * Record training attendance
     * @param trainingAttendance Attendance record
     * @return true if recorded successfully, false otherwise
     */
    boolean recordTrainingAttendance(TrainingAttendance trainingAttendance);
    
    /**
     * Get attendance records for specified training session
     *
     * @param trainingId Training session ID
     * @return List of attendance records with player information
     */
    List<TrainingAttendanceDTO> getTrainingAttendanceByTrainingId(Long trainingId);
    
    /**
     * Record training participants
     * @param participants List of participants
     * @return true if recorded successfully, false otherwise
     */
    boolean recordTrainingParticipants(List<TrainingParticipantDTO> participants);
    
    /**
     * Record injured players in training
     * @param injuries List of injury records
     * @return true if recorded successfully, false otherwise
     */
    boolean recordTrainingInjuries(List<TrainingInjuryRecordDTO> injuries);
    
    /**
     * Record single training participant
     * @param participant Participant information
     * @return true if recorded successfully, false otherwise
     */
    boolean recordTrainingParticipant(TrainingParticipantDTO participant);
    
    /**
     * Record single injured player in training
     * @param injury Injury record
     * @return true if recorded successfully, false otherwise
     */
    boolean recordTrainingInjury(TrainingInjuryRecordDTO injury);
}