---
id: s0-m02
type: module
track: s0
course: s0-c01
order: 2
title: Practice tasks
duration_min: 10
objectives:
  - Know what a practice task is for
  - Tell a Major error from a Minor one
---

## Lesson

### Practice is feedback

A practice task is real work on an example: you review an annotated clip and log the errors you find. We compare your log with a reference answer and show you the difference. Practice gives feedback only.

### Major and Minor

Every error you log gets a code and a severity.

- **Major.** The error changes what the data says. Example: the label says *left hand* and the video shows the right hand.
- **Minor.** The data is still right, but not as the guideline asks. Example: a step starts a little late.

When you are not sure, read the guideline again. Do not guess a severity.

## Quiz

```yaml
quiz:
  pass_mark: 0.8
  questions:
    - id: s0-m02-q1
      type: single
      prompt: "A label names the wrong hand. Which severity is it?"
      options:
        a: "Major"
        b: "Minor"
      answer: a
      explanation: "A wrong hand changes what the data says, so it is a Major."
    - id: s0-m02-q2
      type: true_false
      prompt: "A practice task gives you feedback."
      answer: true
      explanation: "Practice compares your work with a reference answer and shows you the difference."
```

## Practice

```yaml
practice:
  id: s0-m02-p1
  task_type: segment_qc
  clips:
    - clip: SAMPLE-01
      version: seeded
  instructions: "Open the sample clip in the practice desk. Review each step and log every error you find with a code and a severity."
  deliverable: "An error log: step, time, code, severity and a short comment for each error."
  pass_criteria: "Feedback only. We show which errors you found and which you missed."
  time_budget_min: 10
```
