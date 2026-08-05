package com.example.demo.util;

import com.example.demo.dto.BonafideForm;
import com.example.demo.entity.Bonafide;
import com.example.demo.entity.SemesterMarksheet;
import com.example.demo.entity.BlockchainEntry;
import com.example.demo.entity.GraduationCertificate;


import com.fasterxml.jackson.databind.ObjectMapper;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.Image;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.*;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;

/**
 * Central PDF utility for Bonafide and Semester Marksheet generation.
 * - Bonafide: uses buildDocument(...) (reusable footer/QR)
 * - Semester Marksheet: independent generator (option A), supports logo/watermark/QR/blockchain footer
 */
public final class PDFGeneratorUtil {

    private PDFGeneratorUtil() {}

    /* ------------------------------------------------------------
     *  PUBLIC API — BONAFIDE (EXISTING)
     * ------------------------------------------------------------ */

    /** Generate the FORM filled by student */
    public static byte[] generateFormPdf(BonafideForm form, BufferedImage qrImage) throws Exception {
        return buildDocument(qrImage, (doc, writer, fonts) -> {
            addHeader(doc, "BONAFIDE CERTIFICATE REQUEST FORM", fonts.h1);

            addCollegeSection(doc, form.getCollegeName(), form.getCollegeAddress(), fonts);

            addStudentDetailsSection(doc, form, fonts);

            addPurposeSection(doc, form, fonts);

            addDeliverySection(doc, form, fonts);

            addDeclarationSection(doc, form, fonts);

            addOfficeUseSection(doc, form, fonts);
        });
    }

    /** Generate the final BONAFIDE certificate */
    public static byte[] generateCertificatePdf(Bonafide b, BufferedImage qrImage) throws Exception {
        return buildDocument(qrImage, (doc, writer, fonts) -> {
            addHeader(doc, "BONAFIDE CERTIFICATE", fonts.h1);

            addCertificateBody(doc, b, fonts);

            addCertificateVerification(doc, b, fonts);

            addCertificateSignature(doc, b, fonts);
        });
    }

    /* ------------------------------------------------------------
     *  buildDocument (shared helper used by Bonafide flow)
     * ------------------------------------------------------------ */
    private static byte[] buildDocument(BufferedImage qrImage, PdfContent content) throws Exception {
        Document document = new Document(PageSize.A4, 50, 50, 70, 50);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = PdfWriter.getInstance(document, baos);

        document.open();

        FontPack fonts = new FontPack();

        // Render dynamic content
        content.render(document, writer, fonts);

        // Add QR if needed
        if (qrImage != null) {
            addQrCode(document, writer, qrImage);
        }

        // Footer (shared)
        Paragraph footer = new Paragraph(
                "Verify this certificate using the QR code or verification portal.",
                fonts.small
        );
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(20f);
        document.add(footer);

        document.close();
        return baos.toByteArray();
    }

    /* ------------------------------------------------------------
     *  NEW: SEMESTER MARKSHEET PDF GENERATOR (INDEPENDENT - Option A)
     * ------------------------------------------------------------ */

    /**
     * Convenience: generate marksheet without explicit blockchain entry (will print stored document hash if available)
     */
    public static byte[] generateSemesterMarksheet(SemesterMarksheet data, BufferedImage logoImage, BufferedImage qrImage) throws Exception {
        return generateSemesterMarksheet(data, logoImage, qrImage, null);
    }

    /**
     * Independent marksheet generator.
     * If blockEntry != null, prints blockchain details (index, previousHash, blockHash).
     */
    public static byte[] generateSemesterMarksheet(
            SemesterMarksheet data,
            BufferedImage logoImage,
            BufferedImage qrImage,
            BlockchainEntry blockEntry
    ) throws Exception {

        Document document = new Document(PageSize.A4, 36, 36, 72, 50);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = PdfWriter.getInstance(document, baos);

        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16f);
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12f);
        Font normal = FontFactory.getFont(FontFactory.HELVETICA, 10f);
        Font small = FontFactory.getFont(FontFactory.HELVETICA, 9f);

        /* ------------------------------------------------------------
         *    WATERMARK (center) - from logoImage if provided
         * ------------------------------------------------------------ */
        if (logoImage != null) {
            ByteArrayOutputStream wOut = new ByteArrayOutputStream();
            ImageIO.write(logoImage, "png", wOut);
            Image wm = Image.getInstance(wOut.toByteArray());
            wm.scaleToFit(300, 300);

            PdfContentByte under = writer.getDirectContentUnder();
            PdfGState gs = new PdfGState();
            gs.setFillOpacity(0.07f);
            under.saveState();
            under.setGState(gs);

            float wx = (document.right() + document.left()) / 2f - (wm.getScaledWidth() / 2f);
            float wy = (document.top() + document.bottom()) / 2f - (wm.getScaledHeight() / 2f);

            wm.setAbsolutePosition(wx, wy);
            under.addImage(wm);
            under.restoreState();
        }

        /* ------------------------------------------------------------
         * HEADER: logo (left) + college name + titles
         * ------------------------------------------------------------ */
        PdfPTable headerTable = new PdfPTable(3);
        headerTable.setWidths(new float[]{1f, 3f, 1f});
        headerTable.setWidthPercentage(100);

        // left logo cell
        PdfPCell logoCell;
        if (logoImage != null) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(logoImage, "png", out);
            Image logo = Image.getInstance(out.toByteArray());
            logo.scaleToFit(60, 60);
            logoCell = new PdfPCell(logo, false);
        } else {
            logoCell = new PdfPCell(new Phrase(""));
        }
        logoCell.setBorder(Rectangle.NO_BORDER);
        headerTable.addCell(logoCell);

        // center titles
        PdfPCell center = new PdfPCell();
        center.setBorder(Rectangle.NO_BORDER);
        center.setHorizontalAlignment(Element.ALIGN_CENTER);

        Paragraph p1 = new Paragraph(nonNull(data.getCollegeName()), headerFont);
        p1.setAlignment(Element.ALIGN_CENTER);
        center.addElement(p1);

        Paragraph p2 = new Paragraph("B.Tech. DEGREE EXAMINATION", titleFont);
        p2.setAlignment(Element.ALIGN_CENTER);
        center.addElement(p2);

        Paragraph p3 = new Paragraph("GRADE CARD", headerFont);
        p3.setAlignment(Element.ALIGN_CENTER);
        center.addElement(p3);

        headerTable.addCell(center);

        // right blank
        PdfPCell empty = new PdfPCell(new Phrase(""));
        empty.setBorder(Rectangle.NO_BORDER);
        headerTable.addCell(empty);

        document.add(headerTable);

        /* ------------------------------------------------------------
         * TOP DETAILS (Register, Month/Year, Folio)
         * ------------------------------------------------------------ */
        PdfPTable top = new PdfPTable(6);
        top.setWidthPercentage(100);
        top.setWidths(new float[]{1.5f, 2.5f, 1.5f, 2.5f, 1.2f, 2f});

        top.addCell(labelCell("REGISTER NUMBER", normal));
        top.addCell(lineCell(nonNull(data.getRegisterNumber()), normal));
        top.addCell(labelCell("MONTH & YEAR OF EXAM", normal));
        top.addCell(lineCell(nonNull(data.getExamMonthYear()), normal));
        top.addCell(labelCell("FOLIO NUMBER", normal));
        top.addCell(lineCell(nonNull(data.getFolioNumber()), normal));

        top.setSpacingAfter(10f);
        document.add(top);

        /* ------------------------------------------------------------
         * CANDIDATE DETAILS
         * ------------------------------------------------------------ */
        PdfPTable cand = new PdfPTable(4);
        cand.setWidthPercentage(100);
        cand.setWidths(new float[]{1.5f, 3.5f, 1.5f, 3.5f});

        cand.addCell(labelCell("NAME OF THE CANDIDATE", normal));
        cand.addCell(lineCell(data.getCandidateName(), normal));
        cand.addCell(labelCell("DATE OF BIRTH", normal));
        cand.addCell(lineCell(data.getDateOfBirth(), normal));

        cand.addCell(labelCell("GENDER", normal));
        cand.addCell(lineCell(data.getGender(), normal));
        cand.addCell(labelCell("DATE OF PUBLICATION", normal));
        cand.addCell(lineCell(data.getPublicationDate(), normal));

        cand.addCell(labelCell("PROGRAMME & BRANCH", normal));
        cand.addCell(lineCell(data.getProgrammeAndBranch(), normal));

        PdfPCell empty1 = new PdfPCell(new Phrase(""));
        empty1.setBorder(Rectangle.NO_BORDER);
        cand.addCell(empty1);

        PdfPCell empty2 = new PdfPCell(new Phrase(""));
        empty2.setBorder(Rectangle.NO_BORDER);
        cand.addCell(empty2);

        cand.setSpacingAfter(12f);
        document.add(cand);

        /* ------------------------------------------------------------
         * SUBJECT TABLE
         * ------------------------------------------------------------ */
        PdfPTable subTable = new PdfPTable(7);
        subTable.setWidthPercentage(100);
        subTable.setWidths(new float[]{1f, 1.6f, 4f, 1.2f, 1f, 1.2f, 1.2f});

        subTable.addCell(tableHeaderCell("SEM", normal));
        subTable.addCell(tableHeaderCell("SUBJECT CODE", normal));
        subTable.addCell(tableHeaderCell("SUBJECT TITLE", normal));
        subTable.addCell(tableHeaderCell("CREDITS", normal));
        subTable.addCell(tableHeaderCell("GRADE", normal));
        subTable.addCell(tableHeaderCell("ATT CODE", normal));
        subTable.addCell(tableHeaderCell("RESULT", normal));

        if (data.getSubjectsJson() != null && !data.getSubjectsJson().isEmpty()) {
            ObjectMapper om = new ObjectMapper();
            try {
                List<Map<String, String>> list = om.readValue(data.getSubjectsJson(), List.class);
                for (Map<String, String> row : list) {
                    subTable.addCell(tableCell(row.get("sem"), normal));
                    subTable.addCell(tableCell(row.get("subjectCode"), normal));
                    subTable.addCell(tableCell(row.get("subjectTitle"), normal));
                    subTable.addCell(tableCell(row.get("credits"), normal));
                    subTable.addCell(tableCell(row.get("grade"), normal));
                    subTable.addCell(tableCell(row.get("attCode"), normal));
                    subTable.addCell(tableCell(row.get("result"), normal));
                }
            } catch (Exception e) {
                PdfPCell err = new PdfPCell(new Phrase("Error reading subject list", normal));
                err.setColspan(7);
                subTable.addCell(err);
            }
        }

        subTable.setSpacingAfter(14f);
        document.add(subTable);

        /* ------------------------------------------------------------
         * SUMMARY TABLE
         * ------------------------------------------------------------ */
        PdfPTable summary = new PdfPTable(4);
        summary.setWidthPercentage(100);
        summary.setWidths(new float[]{2f, 2f, 2f, 2f});

        summary.addCell(labelCell("Credits Registered", normal));
        summary.addCell(lineCell(data.getCreditsRegistered(), normal));
        summary.addCell(labelCell("Credits Earned", normal));
        summary.addCell(lineCell(data.getCreditsEarned(), normal));

        summary.addCell(labelCell("SGPA", normal));
        summary.addCell(lineCell(data.getSgpa(), normal));
        summary.addCell(labelCell("Total Credits Earned", normal));
        summary.addCell(lineCell(data.getTotalCreditsEarned(), normal));

        summary.addCell(labelCell("CGPA", normal));
        summary.addCell(lineCell(data.getCgpa(), normal));
        summary.addCell(labelCell("Medium of Instruction", normal));
        summary.addCell(lineCell(data.getMediumInstruction(), normal));

        summary.setSpacingAfter(20f);
        document.add(summary);

        /* ------------------------------------------------------------
         * SIGNATURE + DATE
         * ------------------------------------------------------------ */
        PdfPTable sign = new PdfPTable(2);
        sign.setWidthPercentage(100);
        sign.setWidths(new float[]{1f, 1f});

        PdfPCell s1 = new PdfPCell(new Phrase("Signature of Candidate: " + nonNull(data.getSignature()), normal));
        s1.setBorder(Rectangle.NO_BORDER);
        sign.addCell(s1);

        PdfPCell s2 = new PdfPCell(new Phrase("Date: " + nonNull(data.getDate()), normal));
        s2.setHorizontalAlignment(Element.ALIGN_RIGHT);
        s2.setBorder(Rectangle.NO_BORDER);
        sign.addCell(s2);

        document.add(sign);

        /* ------------------------------------------------------------
         * BLOCKCHAIN INFO / DOCUMENT HASH (footer area)
         * ------------------------------------------------------------ */
        // If we have a BlockchainEntry, show its details; otherwise show stored document SHA256 if present.
        PdfPTable bc = new PdfPTable(1);
        bc.setWidthPercentage(100);
        bc.setSpacingBefore(14f);

        if (blockEntry != null) {
            String indexLine = "Block Index: " + (blockEntry.getIndexInChain() == null ? "" : blockEntry.getIndexInChain().toString());
            String prevLine = "Previous Hash: " + nonNull(blockEntry.getPreviousHash());
            String blockHashLine = "Block Hash: " + nonNull(blockEntry.getBlockHash());
            String docHashLine = "Document Hash: " + nonNull(blockEntry.getDataHash());

            Paragraph pIndex = new Paragraph(indexLine, small);
            Paragraph pPrev = new Paragraph(prevLine, small);
            Paragraph pBlock = new Paragraph(blockHashLine, small);
            Paragraph pDoc = new Paragraph(docHashLine, small);

            PdfPCell cell = new PdfPCell();
            cell.setBorder(Rectangle.NO_BORDER);
            cell.addElement(pIndex);
            cell.addElement(pPrev);
            cell.addElement(pBlock);
            cell.addElement(pDoc);
            bc.addCell(cell);
        } else {
            // fallback: print document sha256 stored in the entity
            String docHashLine = "Document SHA-256: " + nonNull(data.getSha256Hash());
            PdfPCell cell = new PdfPCell(new Phrase(docHashLine, small));
            cell.setBorder(Rectangle.NO_BORDER);
            bc.addCell(cell);
        }
        document.add(bc);

        /* ------------------------------------------------------------
         * COLLEGE NAME BOTTOM
         * ------------------------------------------------------------ */
        Paragraph bottom = new Paragraph(nonNull(data.getCollegeName()), headerFont);
        bottom.setAlignment(Element.ALIGN_CENTER);
        bottom.setSpacingBefore(8f);
        document.add(bottom);

        /* ------------------------------------------------------------
         * QR CODE (bottom-right)
         * ------------------------------------------------------------ */
        if (qrImage != null) {
            ByteArrayOutputStream qOut = new ByteArrayOutputStream();
            ImageIO.write(qrImage, "png", qOut);
            Image qr = Image.getInstance(qOut.toByteArray());

            qr.scaleToFit(110, 110);
            float x = document.right() - qr.getScaledWidth();
            float y = document.bottom() + 30;

            qr.setAbsolutePosition(x, y);
            writer.getDirectContent().addImage(qr);
        }

        Paragraph note = new Paragraph(
                "This is a system-generated marksheet. Verify authenticity using QR or the verification portal.",
                small
        );
        note.setAlignment(Element.ALIGN_CENTER);
        note.setSpacingBefore(12f);
        document.add(note);

        document.close();
        return baos.toByteArray();
    }

    /* ------------------------------------------------------------
     * SHARED HELPERS (USED BY BOTH BONAFIDE & MARKSHEET PDFs)
     * ------------------------------------------------------------ */

    private static String nonNull(String s) {
        return s == null ? "" : s;
    }

    private static PdfPCell labelCell(String text, Font f) {
        PdfPCell c = new PdfPCell(new Phrase(nonNull(text), f));
        c.setBorder(Rectangle.NO_BORDER);
        return c;
    }

    private static PdfPCell lineCell(String text, Font f) {
        PdfPCell c = new PdfPCell(new Phrase(nonNull(text), f));
        c.setBorder(Rectangle.BOTTOM);
        c.setPaddingBottom(4f);
        return c;
    }

    private static PdfPCell tableHeaderCell(String text, Font f) {
        PdfPCell c = new PdfPCell(new Phrase(nonNull(text), f));
        c.setBackgroundColor(new Color(230, 230, 230));
        c.setPadding(6f);
        return c;
    }

    private static PdfPCell tableCell(String text, Font f) {
        PdfPCell c = new PdfPCell(new Phrase(nonNull(text), f));
        c.setPadding(4f);
        return c;
    }

    /* ------------------------------------------------------------
     * QR CODE (USED BY BONAFIDE buildDocument)
     * ------------------------------------------------------------ */
    private static void addQrCode(Document doc, PdfWriter writer, BufferedImage qr) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(qr, "png", out);
        Image img = Image.getInstance(out.toByteArray());

        img.scaleToFit(100, 100);
        img.setAbsolutePosition(doc.right() - img.getScaledWidth(), doc.bottom() + 30);

        writer.getDirectContent().addImage(img);
    }

    /* ------------------------------------------------------------
     * INTERNAL FONT PACK FOR BONAFIDE
     * ------------------------------------------------------------ */

    private static class FontPack {
        final Font h1 = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20);
        final Font bold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
        final Font body = FontFactory.getFont(FontFactory.HELVETICA, 12);
        final Font small = FontFactory.getFont(FontFactory.HELVETICA, 10);
    }

    /* Functional interface used by buildDocument(...) */
    @FunctionalInterface
    private interface PdfContent {
        void render(Document doc, PdfWriter writer, FontPack fonts) throws Exception;
    }

    /* ------------------------------------------------------------
     * EXISTING BONAFIDE HELPERS (UNCHANGED)
     * ------------------------------------------------------------ */

    // addHeader, addCollegeSection, addStudentDetailsSection, addPurposeSection, addDeliverySection,
    // addDeclarationSection, addOfficeUseSection, addCertificateBody, addCertificateVerification,
    // addCertificateSignature, addRow, checkbox, simpleCheckbox — these are re-used from your previous code.

    private static void addHeader(Document doc, String title, Font h1) throws DocumentException {
        Paragraph header = new Paragraph(title, h1);
        header.setAlignment(Element.ALIGN_CENTER);
        header.setSpacingAfter(20f);
        doc.add(header);
    }

    private static void addCollegeSection(Document doc, String name, String address, FontPack fonts) throws DocumentException {
        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);

        table.addCell(labelCell("College Name:", fonts.bold));
        table.addCell(lineCell(name, fonts.body));

        table.addCell(labelCell("College Address:", fonts.bold));
        table.addCell(lineCell(address, fonts.body));

        table.setSpacingAfter(12f);
        doc.add(table);
    }

    private static void addStudentDetailsSection(Document doc, BonafideForm f, FontPack fonts) throws DocumentException {
        Paragraph title = new Paragraph("Student Details", fonts.bold);
        title.setSpacingAfter(6f);
        doc.add(title);

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);

        addRow(table, "1. Full Name:", f.getFullName(), fonts);
        addRow(table, "2. Roll / Enrollment:", f.getRollOrEnrollment(), fonts);
        addRow(table, "3. Course:", f.getCourse(), fonts);
        addRow(table, "4. Year/Sem:", f.getYearOrSemester(), fonts);
        addRow(table, "5. Department:", f.getDepartment(), fonts);
        addRow(table, "6. Contact:", f.getContactNumber(), fonts);
        addRow(table, "7. Email:", f.getEmail(), fonts);

        table.setSpacingAfter(12f);
        doc.add(table);
    }

    private static void addPurposeSection(Document doc, BonafideForm f, FontPack fonts) throws DocumentException {
        doc.add(new Paragraph("Purpose of Bonafide Certificate", fonts.bold));

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);

        table.addCell(checkbox(f.isPurposePassport(), "Passport", fonts));
        table.addCell(checkbox(f.isPurposeVisa(), "Visa", fonts));
        table.addCell(checkbox(f.isPurposeScholarship(), "Scholarship", fonts));
        table.addCell(checkbox(f.isPurposeBankAccount(), "Bank Account", fonts));
        table.addCell(checkbox(f.isPurposeInternship(), "Internship", fonts));
        table.addCell(checkbox(f.isPurposeEmployment(), "Employment", fonts));
        table.addCell(checkbox(f.isPurposeHostel(), "Hostel Requirement", fonts));

        table.addCell(labelCell("Other:", fonts.body));
        table.addCell(lineCell(f.isPurposeOther() ? f.getPurposeOtherText() : "", fonts.body));

        table.setSpacingAfter(12f);
        doc.add(table);
    }

    private static void addDeliverySection(Document doc, BonafideForm f, FontPack fonts) throws DocumentException {
        doc.add(new Paragraph("Delivery Preference", fonts.bold));

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(70);

        table.addCell(simpleCheckbox(f.isDeliveryHardCopy(), "Hard Copy", fonts));
        table.addCell(simpleCheckbox(f.isDeliveryDigitalCopy(), "Digital Copy (Email)", fonts));

        doc.add(table);

        doc.add(new Paragraph("If digital, email again:", fonts.body));

        PdfPTable emailTable = new PdfPTable(1);
        emailTable.setWidthPercentage(100);
        emailTable.addCell(lineCell(f.getDigitalEmail(), fonts.body));
        doc.add(emailTable);
    }

    private static void addDeclarationSection(Document doc, BonafideForm f, FontPack fonts) throws DocumentException {
        doc.add(new Paragraph("Declaration", fonts.bold));

        Paragraph p = new Paragraph(
                "I confirm that the information I provided is true. I request issuance of the Bonafide Certificate.",
                fonts.body
        );
        p.setFirstLineIndent(20f);
        p.setSpacingAfter(10f);
        doc.add(p);

        PdfPTable signature = new PdfPTable(2);
        signature.setWidthPercentage(100);
        signature.addCell(labelCell("Signature:", fonts.body));
        signature.addCell(lineCell(f.getStudentSignature(), fonts.body));
        signature.addCell(labelCell("Date:", fonts.body));
        signature.addCell(lineCell(f.getSignatureDate(), fonts.body));
        doc.add(signature);
    }

    private static void addOfficeUseSection(Document doc, BonafideForm f, FontPack fonts) throws DocumentException {
        doc.add(new Paragraph("For Office Use Only", fonts.bold));

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);

        addRow(table, "Received By:", f.getReceivedBy(), fonts);
        addRow(table, "Date of Receipt:", f.getDateOfReceipt(), fonts);

        String verify = (f.getDocumentsVerified() == null)
                ? "☐ Yes ☐ No"
                : (f.getDocumentsVerified() ? "☑ Yes ☐ No" : "☐ Yes ☑ No");

        PdfPCell cell = new PdfPCell(new Phrase("Documents Verified: " + verify, fonts.body));
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setColspan(2);
        table.addCell(cell);

        addRow(table, "Issued On:", f.getCertificateIssuedOn(), fonts);
        addRow(table, "Issued By:", f.getIssuedByStaff(), fonts);

        doc.add(table);
    }

    private static void addCertificateBody(Document doc, Bonafide b, FontPack fonts) throws DocumentException {
        Paragraph p = new Paragraph();
        p.setFirstLineIndent(24f);

        String text =
                "This is to certify that ____________________________ (Student Name), " +
                        "bearing Roll Number _______________________, is a bona fide student of " +
                        nonNull(b.getCollegeName()) +
                        ". They are enrolled in __________________________ (Course/Program) " +
                        "for the _____________________ (Year/Semester).";

        p.add(new Chunk(text, fonts.body));
        p.setSpacingAfter(20f);

        doc.add(p);
    }

    private static void addCertificateVerification(Document doc, Bonafide b, FontPack fonts) throws DocumentException {
        Paragraph p = new Paragraph();
        p.setFirstLineIndent(24f);
        p.add(new Chunk(
                "This certificate is issued upon the student’s request for the purpose of ________________________________.",
                fonts.body
        ));
        p.setSpacingAfter(20f);
        doc.add(p);
    }

    private static void addCertificateSignature(Document doc, Bonafide b, FontPack fonts) throws DocumentException {
        Paragraph p = new Paragraph();

        p.add(new Chunk("Date: ______________________\n", fonts.body));
        p.add(new Chunk("Place: " + nonNull(b.getCollegeAddress()) + "\n\n", fonts.body));

        PdfPTable t = new PdfPTable(1);
        t.setWidthPercentage(100);

        PdfPCell sig = new PdfPCell();
        sig.setBorder(Rectangle.NO_BORDER);
        sig.setHorizontalAlignment(Element.ALIGN_CENTER);

        sig.addElement(new Paragraph("_______________________________________", fonts.body));
        sig.addElement(new Paragraph("Authorized Signatory", fonts.small));
        sig.addElement(new Paragraph(nonNull(b.getCollegeName()), fonts.small));

        t.addCell(sig);
        doc.add(t);
    }

    private static void addRow(PdfPTable table, String label, String value, FontPack fonts) {
        table.addCell(labelCell(label, fonts.body));
        table.addCell(lineCell(value, fonts.body));
    }

    private static PdfPCell checkbox(boolean checked, String text, FontPack fonts) {
        String box = checked ? "☑" : "☐";
        PdfPCell c = new PdfPCell(new Phrase(box + " " + text, fonts.body));
        c.setBorder(Rectangle.NO_BORDER);
        return c;
    }

    private static PdfPCell simpleCheckbox(boolean checked, String text, FontPack fonts) {
        return checkbox(checked, text, fonts);
    }
    /* ------------------------------------------------------------
     *  NEW: GRADUATION CERTIFICATE PDF GENERATOR
     * ------------------------------------------------------------ */
    public static byte[] generateGraduationCertificate(
            GraduationCertificate data,
            BufferedImage logoImg,
            BufferedImage watermarkImg,
            BufferedImage qrImg
    ) throws Exception {

        // LANDSCAPE format
        Document document = new Document(PageSize.A4.rotate(), 36, 36, 36, 36);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = PdfWriter.getInstance(document, baos);

        document.open();

        // Fonts
        Font bigBlue = new Font(Font.HELVETICA, 34, Font.BOLD, new Color(0, 70, 140));
        Font bold20 = new Font(Font.HELVETICA, 20);
        Font bold24 = new Font(Font.HELVETICA, 24);
        Font nameFont = new Font(Font.HELVETICA, 30);
        Font normal16 = new Font(Font.HELVETICA, 16);
        Font small = new Font(Font.HELVETICA, 10);

        /* ------------------------------------------------------------
         * 1) DOUBLE BORDER (Outer gold, inner blue)
         * ------------------------------------------------------------ */
        PdfContentByte cb = writer.getDirectContent();
        cb.setColorStroke(new Color(212, 175, 55)); // gold
        cb.rectangle(20, 20, document.getPageSize().getWidth() - 40, document.getPageSize().getHeight() - 40);
        cb.stroke();

        cb.setColorStroke(new Color(0, 70, 140)); // blue
        cb.rectangle(28, 28, document.getPageSize().getWidth() - 56, document.getPageSize().getHeight() - 56);
        cb.stroke();

        /* ------------------------------------------------------------
         * 2) WATERMARK (middle rotated)
         * ------------------------------------------------------------ */
        if (watermarkImg != null) {
            ByteArrayOutputStream wOut = new ByteArrayOutputStream();
            ImageIO.write(watermarkImg, "png", wOut);
            Image wm = Image.getInstance(wOut.toByteArray());
            wm.scaleToFit(400, 400);
            wm.setRotationDegrees(15);
            float x = (document.getPageSize().getWidth() - wm.getScaledWidth()) / 2;
            float y = (document.getPageSize().getHeight() - wm.getScaledHeight()) / 2;

            PdfGState gs = new PdfGState();
            gs.setFillOpacity(0.15f);

            PdfContentByte under = writer.getDirectContentUnder();
            under.saveState();
            under.setGState(gs);
            wm.setAbsolutePosition(x, y);
            under.addImage(wm);
            under.restoreState();
        }

        /* ------------------------------------------------------------
         * 3) HEADER (logo + SRM text)
         * ------------------------------------------------------------ */
        PdfPTable header = new PdfPTable(2);
        header.setWidthPercentage(100);
        header.setWidths(new float[]{1f, 4f});

        // Logo cell
        PdfPCell logoCell;
        if (logoImg != null) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(logoImg, "png", out);
            Image logo = Image.getInstance(out.toByteArray());
            logo.scaleToFit(80, 80);
            logoCell = new PdfPCell(logo, false);
        } else {
            logoCell = new PdfPCell(new Phrase(""));
        }
        logoCell.setBorder(Rectangle.NO_BORDER);
        logoCell.setHorizontalAlignment(Element.ALIGN_LEFT);
        header.addCell(logoCell);

        // SRM header text
        PdfPCell text = new PdfPCell();
        text.setBorder(Rectangle.NO_BORDER);

       
        Paragraph inst = new Paragraph("Graduation Certificate ", bold20);
        inst.setAlignment(Element.ALIGN_LEFT);

        Paragraph deemed = new Paragraph("Deemed to be University u/s 3 of UGC Act, 1956.", small);
        deemed.setAlignment(Element.ALIGN_LEFT);

        
        text.addElement(inst);
        text.addElement(deemed);

        header.addCell(text);

        header.setSpacingAfter(40);
        document.add(header);

        /* ------------------------------------------------------------
         * 4) MAIN BODY
         * ------------------------------------------------------------ */
       

        Paragraph degree = new Paragraph(data.getDegreeName(), bold24);
        degree.setAlignment(Element.ALIGN_CENTER);
        degree.setSpacingAfter(30);
        document.add(degree);

        Paragraph to = new Paragraph("to", normal16);
        to.setAlignment(Element.ALIGN_CENTER);
        to.setSpacingAfter(20);
        document.add(to);

        Paragraph name = new Paragraph(data.getStudentName(), nameFont);
        name.setAlignment(Element.ALIGN_CENTER);
        name.setSpacingAfter(20);
        document.add(name);

        Paragraph date = new Paragraph("on " + data.getGraduationDate(), normal16);
        date.setAlignment(Element.ALIGN_CENTER);
        date.setSpacingAfter(60);
        document.add(date);

        /* ------------------------------------------------------------
         * 5) SIGNATURE BLOCK
         * ------------------------------------------------------------ */
        PdfPTable sign = new PdfPTable(2);
        sign.setWidthPercentage(100);
        sign.setWidths(new float[]{1f, 1f});

        PdfPCell left = new PdfPCell();
        left.setBorder(Rectangle.NO_BORDER);
        left.setHorizontalAlignment(Element.ALIGN_CENTER);
        left.addElement(new Paragraph("Designation", bold20));
       
       

        PdfPCell right = new PdfPCell();
        right.setBorder(Rectangle.NO_BORDER);
        right.setHorizontalAlignment(Element.ALIGN_CENTER);
        right.addElement(new Paragraph("Designation", bold20));
       
       

        sign.addCell(left);
        sign.addCell(right);

        sign.setSpacingAfter(40);
        document.add(sign);

        /* ------------------------------------------------------------
         * 6) BARCODE (bottom center)
         * ------------------------------------------------------------ */
        Barcode128 code128 = new Barcode128();
        code128.setCode("GRAD-" + data.getId());  // ✅ correct, safe
        code128.setCodeType(Barcode128.CODE128);
        code128.setBarHeight(40);
        Image barcodeImg = code128.createImageWithBarcode(writer.getDirectContent(), null, null);

        float bx = (document.getPageSize().getWidth() - barcodeImg.getScaledWidth()) / 2;
        barcodeImg.setAbsolutePosition(bx, 40);
        writer.getDirectContent().addImage(barcodeImg);

        /* ------------------------------------------------------------
         * 7) QR Code (bottom-right)
         * ------------------------------------------------------------ */
        if (qrImg != null) {
            ByteArrayOutputStream qOut = new ByteArrayOutputStream();
            ImageIO.write(qrImg, "png", qOut);
            Image qr = Image.getInstance(qOut.toByteArray());
            qr.scaleToFit(120, 120);
            qr.setAbsolutePosition(document.getPageSize().getWidth() - 150, 30);
            writer.getDirectContent().addImage(qr);
        }

        document.close();
        return baos.toByteArray();
    }

}
