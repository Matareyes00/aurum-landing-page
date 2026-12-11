/** Los tres tipos de tarea genéricos de la mesa. El dominio (taxonomía, guía) es dato, no código. */
export const WORKFLOW_IDS = ['segment_qc', 'caption_qc', 'pairwise_preference']

export const WORKFLOWS = [
  { id: 'segment_qc', number: 1, title: 'Segment QC', tagline: 'Review the steps, hands, objects and boundaries of an annotated clip.', media: 'single' },
  { id: 'caption_qc', number: 2, title: 'Caption QC', tagline: 'Check a caption against what actually happens in the video.', media: 'single' },
  { id: 'pairwise_preference', number: 3, title: 'Pairwise preference', tagline: 'Compare two outputs and defend a preference.', media: 'comparison' },
]

export const DEFAULT_REASONS = {
  pairwise_preference: ['Better prompt adherence', 'More plausible motion and physics', 'Stronger temporal consistency', 'Fewer visual artifacts'],
}

/** Severidad de un hallazgo. */
export const SEVERITIES = ['major', 'minor']

/**
 * Parámetros de severidad y veredicto. Son datos: un pack puede traer los suyos
 * (`severity_params` en pack.yaml) y una tarea los lleva en `severityParams`.
 * Cada banda es [mínimo, máximo] de Load; `null` es "sin tope".
 */
export const DEFAULT_SEVERITY_PARAMS = {
  major_weight: 4,
  verdict_bands: {
    ship: [0, 1],
    ship_with_notes: [2, 3],
    fix: [4, 7],
    re_review: [8, null],
  },
}

export function severityParams(source) {
  return {
    major_weight: Number(source?.major_weight) > 0 ? Number(source.major_weight) : DEFAULT_SEVERITY_PARAMS.major_weight,
    verdict_bands: source?.verdict_bands || DEFAULT_SEVERITY_PARAMS.verdict_bands,
  }
}

/** Load = major_weight × Major + Minor. */
export function issueLoad(issues = [], params) {
  const { major_weight: weight } = severityParams(params)
  const major = issues.filter((issue) => issue.severity === 'major').length
  const minor = issues.filter((issue) => issue.severity === 'minor').length
  return { major, minor, weight, load: major * weight + minor }
}

/** Veredicto que da el Load según las bandas. */
export function suggestedVerdict({ load }, params) {
  const bands = Object.entries(severityParams(params).verdict_bands)
  const match = bands.find(([, [min, max]]) => load >= min && (max === null || max === undefined || load <= max))
  return match ? match[0] : bands[bands.length - 1][0]
}

/** Veredictos posibles de un clip, en el orden de las bandas. */
export function verdictOptions(params) {
  return Object.keys(severityParams(params).verdict_bands)
}

// Codex de muestra. La taxonomía real de cada proyecto no vive en el código:
// se carga desde Admin → Codex (o, más adelante, desde el backend).
// [código, familia, nombre, severidad por defecto, definición, cómo verificar, cuándo no usarlo]
export const CODEX_SEED = [
  ['SMP-MISS', 'Sample · content', 'Missing item', 'major', 'Something the guideline requires is in the video and the annotation does not cover it.', 'Watch the clip at normal speed and compare it with the list of annotated items.', 'Do not use it for things the guideline leaves out on purpose.'],
  ['SMP-WRNG', 'Sample · content', 'Wrong label', 'major', 'The annotation names something different from what the video shows.', 'Pause on a clear frame and compare the label with what you see.', 'Do not use it when the label is true but too general.'],
  ['SMP-TIME', 'Sample · form', 'Timing off', 'minor', 'A start or end time is close to the right moment, but not where the guideline puts it.', 'Step frame by frame around the time and compare it with the guideline.', 'Do not use it for a difference inside the tolerance of the guideline.'],
  ['SMP-STYL', 'Sample · form', 'Style rule broken', 'minor', 'A field keeps its meaning but breaks a style rule of the guideline.', 'Compare the field with the style rules of the guideline.', 'Do not use it when the value itself is wrong.'],
].map(([id, category, name, defaultSeverity, definition, useWhen, doNotUseWhen]) => ({
  id, category, label: `${id} · ${name}`, definition, useWhen, doNotUseWhen, defaultSeverity,
}))

export const CODEX_VERSION = 'Sample v1'

export function workflowById(id) {
  return WORKFLOWS.find((workflow) => workflow.id === id) || null
}

export function createWorkflowConfigs() {
  return Object.fromEntries(WORKFLOWS.map((workflow) => [workflow.id, {
    workflowId: workflow.id,
    enabled: true,
    primaryReasons: DEFAULT_REASONS[workflow.id] || [],
    codexCategories: [],
    updatedAt: new Date(0).toISOString(),
  }]))
}
