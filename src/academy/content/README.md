# Academy content

The portal reads every markdown file under `tracks/`. The domain is data: adding a track is adding a folder.

- `track.md`: `type: track`, with `id`, `order`, `title`, `summary`, `certificate`.
- `course.md`: `type: course`, with `id`, `track`, `order`, `title`, `duration_hours`, `modules` (ids, in order).
- One file per module: `type: module`, with `id`, `course`, `order`, `title`, `duration_min`, `objectives`. The body has `## Lesson`, `## Quiz` (a yaml block) and, optionally, `## Practice` (a yaml block).

This repo is public. It holds one sample course only. Real course material is kept outside the repo.
