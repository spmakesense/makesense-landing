# makesense-landing

## Instagram agent (Shirel Prager – mortgage advisor)
- Skills `ig-*` (from github.com/Jakeschincariol/instagram-agent-skill, MIT) live in `.claude/skills/`.
- Voice profile: `.claude/instagram/voice.md` (copy to `~/.claude/instagram/voice.md` when a skill expects it). Always write Instagram content in Hebrew, in Shirel's voice.
- Guide followed: "Claude אינסטגרם" PDF by AY Digital Marketing (install -> voice.md -> write -> engage -> profile/plan -> viral -> ship -> routine).
- The Python tools (hookscore.py, beats.py, humanize.py, detect.py) are English-tuned; for Hebrew rely on Claude's judgment for hook scoring.
- Reference material (guides supplied by the user) in `.claude/instagram/reference/`: 103 hook templates (Hebrew), Hebrew AI-writing banned words/phrases, landing page copy guide, GEO guide. Use the banned-phrases list when running /ig-human for Hebrew.
- Voice rules chosen so far: calm and professional tone, clean Hebrew, no emoji, sometimes on camera and sometimes screen recording. Audience: first-time buyers/upgraders, refinance, investors, self-employed.
