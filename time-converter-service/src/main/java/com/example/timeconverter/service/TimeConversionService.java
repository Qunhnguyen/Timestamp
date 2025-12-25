package com.example.timeconverter.service;

import com.example.timeconverter.dto.DateToTimestampRequest;
import com.example.timeconverter.dto.DateToTimestampResponse;
import com.example.timeconverter.dto.TimestampToDateResponse;
import com.example.timeconverter.exception.BadRequestException;
import org.springframework.stereotype.Service;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Service
public class TimeConversionService {

    private static final DateTimeFormatter HUMAN_READABLE_FORMATTER =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    public TimestampToDateResponse convertTimestampToDate(long value, String unit, String timezone) {
        TimeUnitType unitType = TimeUnitType.from(unit);
        ZoneId zone = resolveZone(timezone);

        Instant instant = toInstant(value, unitType);
        String humanDate = HUMAN_READABLE_FORMATTER.withZone(zone).format(instant);

        return new TimestampToDateResponse(value, unitType.value(), zone.getId(), humanDate);
    }

    public DateToTimestampResponse convertDateToTimestamp(DateToTimestampRequest request) {
        TimeUnitType unitType = TimeUnitType.from(request.unit());
        ZoneId zone = resolveZone(request.timezone());

        DateTimeFormatter formatter;
        try {
            formatter = DateTimeFormatter.ofPattern(request.pattern());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Invalid date pattern", ex);
        }

        LocalDateTime localDateTime;
        try {
            localDateTime = LocalDateTime.parse(request.dateTime(), formatter);
        } catch (DateTimeParseException ex) {
            throw new BadRequestException("Invalid date format", ex);
        }

        Instant instant;
        try {
            instant = localDateTime.atZone(zone).toInstant();
        } catch (DateTimeException ex) {
            throw new BadRequestException("Invalid date or timezone", ex);
        }

        try {
            long timestamp = unitType == TimeUnitType.SECONDS ? instant.getEpochSecond() : instant.toEpochMilli();
            return new DateToTimestampResponse(timestamp, unitType.value());
        } catch (ArithmeticException ex) {
            throw new BadRequestException("Timestamp overflow", ex);
        }
    }

    private Instant toInstant(long value, TimeUnitType unit) {
        try {
            if (unit == TimeUnitType.SECONDS) {
                return Instant.ofEpochSecond(value);
            }
            return Instant.ofEpochMilli(value);
        } catch (DateTimeException ex) {
            throw new BadRequestException("Timestamp overflow or invalid value", ex);
        }
    }

    private ZoneId resolveZone(String zoneId) {
        if (zoneId == null || zoneId.isBlank()) {
            return ZoneId.systemDefault();
        }
        try {
            return ZoneId.of(zoneId);
        } catch (DateTimeException ex) {
            throw new BadRequestException("Invalid timezone", ex);
        }
    }
}
