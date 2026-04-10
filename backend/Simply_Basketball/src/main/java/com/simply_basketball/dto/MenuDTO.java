package com.simply_basketball.dto;

import lombok.Data;
import java.util.List;

@Data
public class MenuDTO {
    private String path;           // Route path
    private String component;      // Component path
    private String name;          // Menu name
    private MetaDTO meta;         // Meta data
    private List<MenuDTO> children; // Submenu

    @Data
    public static class MetaDTO {
        private String title;      // Menu title
        private String icon;       // Menu icon
    }
}