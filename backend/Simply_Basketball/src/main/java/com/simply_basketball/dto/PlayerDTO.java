package com.simply_basketball.dto;

import com.simply_basketball.entity.enums.PlayerPosition;
import lombok.Data;

@Data
public class PlayerDTO {
    private Long id;
    private String playerName;
    private String playerImage;
    private PlayerPosition position;
    private Integer teamId;
    private String teamName;
    private Boolean isYouthPlayer;


}