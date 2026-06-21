// Intake is now a static Select field (January / May / September) on the
// Frappe Web Form – no need to fetch records from the server.
export const INTAKE_OPTIONS = ['January', 'May', 'September'] as const
export type IntakeOption = typeof INTAKE_OPTIONS[number]
