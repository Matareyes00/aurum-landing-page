---
rule: SP-R02
order: 2
---

### SP-R02 · A tighter tolerance

**The rule.** A time can be up to 0.2 s away from the right frame. More than that is an error.

| Difference | Base guideline | This pack |
|---|---|---|
| 0.1 s | Not an error | Not an error |
| 0.4 s | Not an error | Error |

**How to notice it.** Step frame by frame around the time. Count the frames between the time in the label and the frame the guideline asks for.

**Error code if broken:** SMP-TIME · Minor
