package com.example.timeconverter.controller;

import com.example.timeconverter.dto.DateToTimestampRequest;
import com.example.timeconverter.dto.DateToTimestampResponse;
import com.example.timeconverter.dto.TimestampToDateResponse;
import com.example.timeconverter.service.TimeConversionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/convert")
@Validated
public class TimeConversionController {

    private final TimeConversionService timeConversionService;

    public TimeConversionController(TimeConversionService timeConversionService) {
        this.timeConversionService = timeConversionService;
    }

    @GetMapping("/timestamp-to-date")
    public ResponseEntity<TimestampToDateResponse> timestampToDate(
            @RequestParam("value") long value,
            @RequestParam("unit") @NotBlank(message = "unit is required") String unit,
            @RequestParam(value = "timezone", required = false) String timezone
    ) {
        TimestampToDateResponse response = timeConversionService.convertTimestampToDate(value, unit, timezone);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/date-to-timestamp")
    public ResponseEntity<DateToTimestampResponse> dateToTimestamp(
            @Valid @RequestBody DateToTimestampRequest request
    ) {
        DateToTimestampResponse response = timeConversionService.convertDateToTimestamp(request);
        return ResponseEntity.ok(response);
    }
}
