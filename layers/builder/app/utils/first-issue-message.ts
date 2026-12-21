import type { ZodError } from 'zod'

export function getFirstIssueMessage(error: ZodError) {
  return error.issues[0]?.message ?? 'Revise os dados informados.'
}
