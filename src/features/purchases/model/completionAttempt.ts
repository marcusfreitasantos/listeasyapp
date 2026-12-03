export const takeCompletionId = (
  pendingId: string | null,
  createId: () => string,
) => pendingId ?? createId();

export const completionIdAfterAttempt = (succeeded: boolean, id: string) =>
  succeeded ? null : id;
