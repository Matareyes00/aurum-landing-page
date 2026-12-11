---
rule: SP-R01
order: 1
---

### SP-R01 · Times as minutes and seconds

**The rule.** Write every time as `mm:ss.d`. Two digits for the minutes, one decimal for the seconds.

| Correct | Wrong | Why it is wrong |
|---|---|---|
| `01:04.5` | `64.5` | Seconds only: that was the base guideline |
| `00:07.0` | `0:7` | One digit for the minutes, no decimal |

**How to notice it.** Look for the colon. A time with no colon breaks the rule.

**Error code if broken:** SMP-STYL · Minor
