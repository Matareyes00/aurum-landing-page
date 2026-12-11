/**
 * Score exported evaluations against a gold file kept outside the repo.
 *
 *   node scripts/score-gold.mjs <exports.json> <gold.yaml>
 *
 * exports.json: one export of the portal ("View JSON" on a submitted item), or a list of them.
 * gold.yaml:    items: { <task id>: [ { start_s, end_s, severity, code, family? } ] }
 *               severity_params: { major_weight, boundary_tolerance_s }   (optional)
 */
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { scoreAgainstGold } from '../build/gold-score.js'

const [exportsPath, goldPath] = process.argv.slice(2)
if (!exportsPath || !goldPath) {
  console.error('Usage: node scripts/score-gold.mjs <exports.json> <gold.yaml>')
  process.exit(1)
}

const exported = [].concat(JSON.parse(readFileSync(exportsPath, 'utf8')))
const gold = parse(readFileSync(goldPath, 'utf8'))
const rows = []
for (const evaluation of exported) {
  const seeded = gold.items?.[evaluation.task.id]
  if (!seeded) {
    console.error(`No gold for ${evaluation.task.id}: skipped`)
    continue
  }
  const result = scoreAgainstGold(evaluation.issues, seeded, gold.severity_params)
  rows.push({
    task: evaluation.task.id,
    evaluator: evaluation.evaluatorId,
    'gold score': `${(result.score * 100).toFixed(1)}%`,
    'missed majors': result.missedMajors,
    'false positive weight': result.falsePositiveWeight,
    'active seconds': evaluation.timing?.activeSeconds ?? '',
  })
}
console.table(rows)
