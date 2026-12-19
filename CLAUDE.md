# makesense-landing

## Instagram agent (Shirel Prager – mortgage advisor)
- Skills `ig-*` (from github.com/Jakeschincariol/instagram-agent-skill, MIT) live in `.claude/skills/`.
- Voice profile: `.claude/instagram/voice.md` (copy to `~/.claude/instagram/voice.md` when a skill expects it). Always write Instagram content in Hebrew, in Shirel's voice.
- Guide followed: "Claude אינסטגרם" PDF by AY Digital Marketing (install -> voice.md -> write -> engage -> profile/plan -> viral -> ship -> routine).
- The Python tools (hookscore.py, beats.py, humanize.py, detect.py) are English-tuned; for Hebrew rely on Claude's judgment for hook scoring.
- Reference material (guides supplied by the user) in `.claude/instagram/reference/`: 103 hook templates (Hebrew), Hebrew AI-writing banned words/phrases, landing page copy guide, GEO guide. Use the banned-phrases list when running /ig-human for Hebrew.
- Voice rules chosen so far: calm and professional tone, clean Hebrew, no emoji, sometimes on camera and sometimes screen recording. Audience: first-time buyers/upgraders, refinance, investors, self-employed.

## Video editor (AY Video Editor, github.com/Amiryaco/ay-video-editor, MIT)
- Skills `brand-reels`, `video-edit`, `hebrew-captions`, `motion-broll` live in `.claude/skills/`; start with `brand-reels` for any "edit this reel" request. Brand kit: `motion/brands.json` (add Shirel's colours/handle there). Demo template: `examples/showcase/`.
- Environment: run `bash scripts/setup-env.sh` once per cloud session (installs ffmpeg, python libs, Playwright). Hebrew transcription uses the ivrit-ai model from Hugging Face; the environment must allow huggingface.co and its CDN hosts.
- Output: vertical 1080x1920, Hebrew captions RTL. Never invent numbers or quotes. Never commit videos. Never push to the upstream repo; learned preferences go in `motion/my-notes.md`.
