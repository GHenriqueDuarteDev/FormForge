export type CreateSubmissionResponse = {
  submissionId: string
}

export type SubmissionListItem = {
  id: string
  offerId: string
  snapshotId: string
  answersData: Record<string, unknown>
  submittedAt: string
}
