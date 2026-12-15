# Sivara LMS — Mandatory Agent Rules & UI/UX Self-Correction Protocol

> **CRITICAL DIRECTIVE FOR ALL AGENTS**:
> Before implementing or designing ANY UI, the agent must study this protocol and guarantee that NO past mistakes are repeated.

## 1. Past Mistakes Catalog (Anti-Patterns to Never Repeat)

1. **Never push core work tables below the fold**:
   - Do NOT place oversized metric cards or decorative banners that take up the top half of the screen.
   - The primary operational view (table, calendar, or list) must be visible immediately above the fold. Secondary statistics belong at the bottom or in a compact layout.

2. **No Bold Text Overload (Typographic Restraint)**:
   - Use `fontWeight: 600` maximum for main entity names and titles.
   - Use `fontWeight: 500` or `400` for body copy.
   - Muted secondary metadata must use `grey.500` or `text.secondary`.
   - Never set entire rows or chips to `fontWeight: 700` or `800`.

3. **Always Follow the "Sekat-Sekat" Table Pattern**:
   - Reference: `src/views/teacher/dashboard/ScheduleTableCard.jsx`.
   - Use `TableHead` with `bgcolor: 'grey.50'`, `borderBottom: 1px solid grey[300]`.
   - Columns must have subtle vertical separators (`borderRight: 1px solid grey[200]`).
   - Clean hover effects and soft status badges.

4. **Zero "AI Slop" Plain Text Grey Boxes in Detail Views**:
   - Never stack raw `<Paper sx={{ bgcolor: 'grey.50' }}>` containers filled with unformatted text.
   - Use structured, domain-tailored components:
     - Checklist matrices with checkmark badges (`✓ Terverifikasi`, `✓ Sesuai`).
     - Visual rating dots (`● ● ● ○ 3/4`).
     - Quotation cards for factual comments/feedback.
     - Direct-download/preview file cards (PDF/DOCX) and photo lightboxes.
     - True vertical timelines with connecting lines and colored nodes for chronological logs.
     - Side-by-side contrasting cards (e.g. green strengths vs. violet action plans).

5. **No Jargon or Technical Codes in Titles**:
   - Never use technical jargon like "User Journey", "Flow UI UX", or raw database subject codes in headers.
   - Keep titles clean, friendly, and human-readable in Indonesian (e.g. "Supervisi Akademik Guru").

6. **Always Provide Empty States**:
   - Every list, filter, or table must have a friendly empty state with an icon and clear message.

7. **Verify Imports & Run Build Before Completion**:
   - Never leave unimported MUI components (`Typography`, `Grid`, etc.).
   - Always run `npm run build` to verify 100% build integrity.

8. **No Early Over-Engineering**:
   - "Lebih Simple, Lebih Baik". Solidify layout and user experience first.
