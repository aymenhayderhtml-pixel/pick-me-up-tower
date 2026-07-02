# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# project-workflow
See [project-workflow/taste.md](project-workflow/taste.md)
# ui-design
- Design for landscape as the primary viewport target (Android landscape, 2340×1080); use the extra horizontal space for persistent side panels, split layouts, and dashboard-style screens instead of vertical stacking or portrait-first responsive design. Confidence: 0.85
- Redesign UI one screen at a time (Title → Hub → Tower → Party → Summon → Roster → Combat → Victory → Defeat → Settings), finishing and verifying each before moving to the next. Confidence: 0.75

# code-style
- Use data-driven development: read all configurable/balance values from JSON configs, never hardcode game balance values. Confidence: 0.85
- Never leave TODO placeholders or dead code in implementation. Confidence: 0.80
- Keep files focused on a single responsibility; avoid duplicated logic; use descriptive naming; keep functions small; comment only where intent is not obvious. Confidence: 0.75

# architecture
See [architecture/taste.md](architecture/taste.md)
