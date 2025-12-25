package com.example.timeconverter.dto;

public record TimestampToDateResponse(long inputTimestamp,
                                      String unit,
                                      String timezone,
                                      String humanDate) {
}
