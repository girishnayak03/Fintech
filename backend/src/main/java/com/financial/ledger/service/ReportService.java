package com.financial.ledger.service;

import com.financial.ledger.model.LedgerEntry;
import com.financial.ledger.repository.LedgerEntryRepository;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final LedgerEntryRepository ledgerEntryRepository;

    public ByteArrayInputStream generateMonthlyStatement(UUID accountId) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            document.add(new Paragraph("Monthly Statement"));
            document.add(new Paragraph("Account ID: " + accountId));
            document.add(new Paragraph("------------------------------------------------"));

            PdfPTable table = new PdfPTable(4);
            table.addCell("Date");
            table.addCell("Type");
            table.addCell("Amount");
            table.addCell("Description");

            List<LedgerEntry> entries = ledgerEntryRepository.findByAccountId(accountId);
            
            for (LedgerEntry entry : entries) {
                table.addCell(entry.getTransaction().getTimestamp().toString());
                table.addCell(entry.getType().toString());
                table.addCell(entry.getAmount().toString());
                table.addCell(entry.getTransaction().getDescription());
            }

            document.add(table);
            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF", e);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
