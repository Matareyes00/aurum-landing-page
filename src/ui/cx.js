/** Une clases ignorando valores vacíos. */
export function cx(...parts) {
  return parts.filter(Boolean).join(' ')
}
