package com.financial.ledger.controller;

import com.financial.ledger.service.AdvisoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/advisory")
@RequiredArgsConstructor
public class AdvisoryController {

    private final AdvisoryService advisoryService;

    @PostMapping("/generate")
    public ResponseEntity<Map<String, String>> generateAdvice(@RequestBody Map<String, Object> userData) {
        String advice = advisoryService.generateAdvice(userData);
        return ResponseEntity.ok(Map.of("advice", advice));
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@RequestBody Map<String, String> request) {
        String message = request.get("message");
        String reply = advisoryService.chat(message);
        return ResponseEntity.ok(Map.of("reply", reply));
    }
}
