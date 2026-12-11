# Academy content

The portal reads every markdown file under `tracks/`. The domain is data: adding a track is adding a folder.

- `track.md`: `type: track`, with `id`, `order`, `title`, `summary`, `certificate`.
- `course.md`: `type: course`, with `id`, `track`, `order`, `title`, `duration_hours`, `modules` (ids, in order).
- One file per module: `type: module`, with `id`, `course`, `order`, `title`, `duration_min`, `objectives`. The body has `## Lesson`, `## Quiz` (a yaml block) and, optionally, `## Practice` (a yaml block).

This repo is public. It holds one sample course only. Real course material is kept outside the repo.

## Layers

A track declares `layer: common` or `layer: domain` in `track.md` (a domain track also sets `domain:`).
The third layer, `project`, is a Project Pack.

## Project Packs

A pack is one folder under `packs/`. To add a pack, copy a folder and edit the files. No component changes.

```
packs/<pack_id>/
  pack.yaml     pack_id, title, summary, domain, base_guideline, guideline_version, status, severity_params, qualification
  rules.yaml    rules: id, area, statement, vs_base (same | changed | new | removed), base_rule, base_statement, taxonomy_code, severity, source
  quiz.yaml     quiz: pass_mark, questions (each one with `rule:`)
  cards/*.md    one rule card per file; frontmatter `rule:` and `order:`
  gold/         never read by the build; keep real gold outside the repo anyway
```

The portal shows the rules whose `vs_base` is not `same` first, as a table: base guideline against this project.

`severity_params` sets the weight of a Major and the verdict bands:

```yaml
severity_params:
  major_weight: 4
  verdict_bands:
    ship: [0, 1]
    ship_with_notes: [2, 3]
    fix: [4, 7]
    re_review: [8, null]
```

## Answer keys

The build drops these keys wherever they appear: `gold_annotation`, `seed_log`, `answer_key`, `decoys`, `seeded_errors`, `clip_needed`, `flag_report`, `expected_*`.
Quiz answers do reach the browser, because quizzes are checked there. Do not use a quiz as a qualification. See "Claves y gold" in the repo README.
