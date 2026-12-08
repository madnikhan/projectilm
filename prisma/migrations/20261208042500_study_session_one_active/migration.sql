-- Enforce at most one RUNNING or PAUSED study session per user (Phase 3 timer invariant).
CREATE UNIQUE INDEX study_session_one_active_per_user
ON "StudySession" ("userId")
WHERE status IN ('RUNNING', 'PAUSED');
