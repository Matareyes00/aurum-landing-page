---
id: s0-m01
type: module
track: s0
course: s0-c01
order: 1
title: Lessons and quizzes
duration_min: 8
objectives:
  - See how a lesson is laid out
  - Answer the three kinds of quiz question
---

## Lesson

### What a module is

A module is one short lesson, then a quiz. You read the lesson, answer the quiz, and the next module opens when you pass.

### How quizzes work

| Rule | Value |
|---|---|
| Pass mark | 80% |
| Retries | As many as you need |
| What we keep | Your **first** score and your best score |

> A quiz checks that you read the lesson. It does not decide a certificate on its own.

### Kinds of question

- **Single choice.** One answer is right.
- **Multiple choice.** Choose every answer that is right. A partly right answer counts as wrong.
- **True or false.**

## Quiz

```yaml
quiz:
  pass_mark: 0.8
  questions:
    - id: s0-m01-q1
      type: single
      prompt: "When does the next module open?"
      options:
        a: "When you open the lesson"
        b: "When you pass the quiz"
        c: "After 24 hours"
      answer: b
      explanation: "Modules open in order. Passing the quiz opens the next one."
    - id: s0-m01-q2
      type: multi
      prompt: "Which scores are kept? Choose all that apply."
      options:
        a: "Your first score"
        b: "Your best score"
        c: "Only your last score"
      answer: [a, b]
      explanation: "The first score shows where you started. The best score shows where you got to."
    - id: s0-m01-q3
      type: true_false
      prompt: "You can retry a quiz only once."
      answer: false
      explanation: "There is no limit on retries."
```
