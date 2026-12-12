# Bac-pedia interface direction

## Product purpose

Bac-pedia is a focused study workspace for Algerian baccalaureate students. The signed-in interface should help a student decide what to study next, find the relevant material, and keep a clear record of their own progress.

## Visual direction

- Identity: Midnight Blue + Soft Lavender.
- Character: considered, quiet, precise, academically focused.
- Language: Arabic-first, RTL; keep technical identifiers and numeric values readable.
- Typography: IBM Plex Sans Arabic for Arabic UI; Inter for numeric values and Latin labels.
- Surface treatment: solid surfaces, fine borders, restrained elevation, deliberate contrast.
- Motion: feedback only; no ambient animation or repeated entrance effects.

## Dashboard decisions

The student home is a working surface, not a marketing page.

1. Tasks are shown from the student's saved task list. Completion checkboxes update the existing state and sync path.
2. Subject progress is rendered from the student's saved progress values and current branch. It is self-reported progress, not official syllabus coverage.
3. Focus sessions use the saved focus-session counter. The label does not imply a daily count.
4. The baccalaureate countdown uses the configured exam date.
5. Empty states offer a real next action; no fabricated activity, charts, testimonials, or sample metrics.

## Component rules

- One clear primary action per panel; secondary actions remain quiet.
- Cards represent distinct tasks or workflows, not generic containers for every piece of text.
- Controls use consistent heights, borders, focus states, disabled states, and keyboard-visible outlines.
- Progress bars require a real stored value and an accessible label.
- Loading, empty, and error feedback must remain distinct.
- Responsive layouts reflow the content; controls remain usable at touch sizes.
- Preserve authentication, role checks, resource visibility, and all existing data contracts.

## Anti-slop references

The dashboard follows the purpose and authenticity tests in:
- https://github.com/LeoStehlik/no-slop-ui
- https://github.com/muris11/anti-ai-slop
- https://github.com/microsoft/skills/tree/main/.github/skills/frontend-design-review

These references are used as design-review guidance. No third-party runtime UI package or agent plugin is installed.
