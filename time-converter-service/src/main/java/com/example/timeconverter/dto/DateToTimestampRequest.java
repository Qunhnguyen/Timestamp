package com.example.timeconverter.dto;

import jakarta.validation.constraints.NotBlank;

public record DateToTimestampRequest(
        @NotBlank(message = "dateTime is required")
        String dateTime,

        @NotBlank(message = "pattern is required")
        String pattern,

        @NotBlank(message = "unit is required")
        String unit,

        String timezone
) {
}
