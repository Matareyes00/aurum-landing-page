/**
 * Gold Score. Runs on the server side of the work (a script over exported
 * evaluations), never in the browser: the gold set stays out of the portal.
 *
 * Rule: a seeded error weighs `major_weight` if Major and 1 if Minor. It is
 * caught when the reviewer logs an error in the same segment with a code of the
 * same family. A catch earns the full weight if the severity is right and 1 if
 * it is wrong. A logged error that matches no seeded error is a false positive
 * and weighs what the reviewer gave it.
 *
 *   Gold Score = caught credit ÷ (seeded weight + false-positive weight)
 */

const family = (code) => String(code || '').split('-')[0]

export function scoreAgainstGold(issues, gold, { major_weight: majorWeight = 4, boundary_tolerance_s: tolerance = 0 } = {}) {
  const weight = (severity) => (severity === 'major' ? majorWeight : 1)
  const used = new Set()
  let credit = 0
  let seededWeight = 0
  const missed = []

  for (const seeded of gold) {
    seededWeight += weight(seeded.severity)
    const index = issues.findIndex((issue, position) => (
      !used.has(position)
      && issue.startSec >= seeded.start_s - tolerance
      && issue.startSec <= seeded.end_s + tolerance
      && family(issue.code ?? issue.tagId) === (seeded.family || family(seeded.code))
    ))
    if (index === -1) {
      missed.push(seeded)
      continue
    }
    used.add(index)
    credit += issues[index].severity === seeded.severity ? weight(seeded.severity) : 1
  }

  const falsePositives = issues.filter((_, position) => !used.has(position))
  const falseWeight = falsePositives.reduce((sum, issue) => sum + weight(issue.severity), 0)
  const total = seededWeight + falseWeight
  return {
    credit,
    seededWeight,
    falsePositiveWeight: falseWeight,
    missedMajors: missed.filter((seeded) => seeded.severity === 'major').length,
    missed: missed.length,
    score: total ? credit / total : 1,
  }
}
