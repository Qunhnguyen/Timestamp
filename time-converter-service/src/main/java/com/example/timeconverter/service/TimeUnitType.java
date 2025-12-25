package com.example.timeconverter.service;

import com.example.timeconverter.exception.BadRequestException;

import java.util.Locale;

public enum TimeUnitType {
    SECONDS("seconds"),
    MILLISECONDS("milliseconds");

    private final String value;

    TimeUnitType(String value) {
        this.value = value;
    }

    public String value() {
        return value;
    }

    public static TimeUnitType from(String unit) {
        if (unit == null) {
            throw new BadRequestException("unit must be seconds or milliseconds");
        }
        String normalized = unit.toLowerCase(Locale.ROOT);
        for (TimeUnitType candidate : values()) {
            if (candidate.value.equals(normalized)) {
                return candidate;
            }
        }
        throw new BadRequestException("unit must be seconds or milliseconds");
    }
}
