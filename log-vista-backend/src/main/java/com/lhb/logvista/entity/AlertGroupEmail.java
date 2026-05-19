package com.lhb.logvista.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertGroupEmail {
    private Long id;
    private Long groupId;
    private String email;
    private LocalDateTime createdAt;
}