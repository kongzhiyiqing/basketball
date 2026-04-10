package com.simply_basketball.dto;

import com.simply_basketball.entity.TrainingSession;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class TrainingSessionDTO {
    // Basic information (inherited from TrainingSession)
    private Long trainingId;
    private Long coachId;
    private String location;
    private LocalDate trainingDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private String skillsCovered;
    private String activities;
    private String weatherCondition;
    private Boolean isCancelled;
    private String notes;
    
    // Additional statistics
    private Integer totalParticipants;    // Number of participants in training
    private String attendanceStatus;       // Present/Absent/Late (format: x/x/x)
    
    // Static method to convert from TrainingSession to DTO
    public static TrainingSessionDTO fromEntity(TrainingSession entity) {
        TrainingSessionDTO dto = new TrainingSessionDTO();
        dto.setTrainingId(entity.getTrainingId());
        dto.setCoachId(entity.getCoachId());
        dto.setLocation(entity.getLocation());
        dto.setTrainingDate(entity.getTrainingDate());
        dto.setStartTime(entity.getStartTime());
        dto.setEndTime(entity.getEndTime());
        dto.setSkillsCovered(entity.getSkillsCovered());
        dto.setActivities(entity.getActivities());
        dto.setWeatherCondition(entity.getWeatherCondition());
        dto.setIsCancelled(entity.getIsCancelled());
        dto.setNotes(entity.getNotes());
        return dto;
    }
}