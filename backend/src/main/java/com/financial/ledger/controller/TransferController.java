package com.financial.ledger.controller;

import com.financial.ledger.dto.TransferRequest;
import com.financial.ledger.service.TransferService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.UUID;

@RestController
@RequestMapping("/api/transfer")
@RequiredArgsConstructor
public class TransferController {

    private final TransferService transferService;

    @PostMapping
    public ResponseEntity<String> transfer(@RequestBody TransferRequest request) {
        transferService.transfer(
                request.getSourceAccountId(),
                request.getTargetAccountId(),
                request.getAmount(),
                request.getDescription()
        );
        return ResponseEntity.ok("Transfer successful");
    }
}
