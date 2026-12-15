# Antigravity Rules — Sivara LMS UI/UX Standards & Past Mistakes

## Mandatory Self-Correction Protocol
Before proposing or writing any UI code, review this checklist:
- [ ] Is the primary working table or content immediately visible above the fold? (No oversized top cards)
- [ ] Is typography clean and restrained? (`fontWeight: 600` max for titles, `500`/`400` for body, muted `grey.500` for secondary info)
- [ ] Does the table follow the "sekat-sekat" pattern with subtle vertical dividers (`borderRight: 1px solid grey[200]`)?
- [ ] Are detail views free of "AI slop" plain grey text boxes? Are structured components used instead (checklist matrices, rating dots, quotation cards, vertical timelines)?
- [ ] Are titles clean and free of codes or jargon (no "User Journey", no raw subject IDs)?
- [ ] Are empty states handled gracefully with light dashed borders and friendly messages?
- [ ] Are all MUI components properly imported (no missing `Typography` or `Grid`)?
- [ ] Has `npm run build` been run to confirm zero build errors?
