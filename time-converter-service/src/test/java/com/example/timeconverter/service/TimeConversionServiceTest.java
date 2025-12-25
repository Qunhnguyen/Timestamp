package com.example.timeconverter.service;

import com.example.timeconverter.dto.DateToTimestampRequest;
import com.example.timeconverter.dto.DateToTimestampResponse;
import com.example.timeconverter.dto.TimestampToDateResponse;
import com.example.timeconverter.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TimeConversionServiceTest {

    private final TimeConversionService service = new TimeConversionService();

    @Test
    void convertsTimestampToDateWithTimezone() {
        TimestampToDateResponse response = service.convertTimestampToDate(0L, "seconds", "Asia/Ho_Chi_Minh");
        assertEquals("01/01/1970 07:00:00", response.humanDate());
        assertEquals("seconds", response.unit());
        assertEquals(0L, response.inputTimestamp());
    }

    @Test
    void convertsDateToTimestamp() {
        DateToTimestampRequest request = new DateToTimestampRequest(
                "01/01/1970 00:00:01",
                "dd/MM/yyyy HH:mm:ss",
                "seconds",
                "UTC"
        );
        DateToTimestampResponse response = service.convertDateToTimestamp(request);
        assertEquals(1L, response.timestamp());
        assertEquals("seconds", response.unit());
    }

    @Test
    void rejectsInvalidTimezone() {
        assertThrows(BadRequestException.class, () -> service.convertTimestampToDate(1000L, "seconds", "Invalid/Zone"));
    }
}
