# Setup progress (resume here)

Resume prompt: "תמשיך את ההקמה של comment-to-dm מאיפה שעצרנו" — follow setup/INTERVIEW.md.

Done:
- §0 Skill installed (this folder, loaded from the repo's .claude/skills).
- §1 Zernio API key saved as a network secret on the cloud environment
  "makesense-landing" (host zernio.com, injected by the proxy). There is NO .env.
  Run scripts with `LATE_API_KEY=proxy-injected python3 -I scripts/keyword_dm.py ...`.
- §1 `accounts` verified: Instagram account `shirelpra` + a Facebook page are connected
  on profile "Default". Read ids from `accounts`, never type them.

Next:
- §2 question 1 of 4: what is being given away (guide / template / discount / webinar).

Open issue to raise before flow-create (follow gate): the workflow webhook nodes embed
the API key in their headers, which are stored on Zernio's side. With a proxy-injected
key, the placeholder would be stored instead and the gate/link step would fail.
Options: no follow gate (comment automation only), or put a real key in .env for that
one step.

Nothing has been created on the account yet.
