package com.simply_basketball.dto;

import lombok.Data;
import java.util.List;

/**
 * Training Session Detail DTO, focusing on injury information
 */
@Data
public class TrainingSessionDetailDTO {
    private Long trainingId;
    private List<TrainingInjuryDTO> injuries;

    public static TrainingSessionDetailDTO fromTrainingSession(Long trainingId) {
        TrainingSessionDetailDTO dto = new TrainingSessionDetailDTO();
        dto.setTrainingId(trainingId);
        return dto;
    }
}