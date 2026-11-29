export function ac(state, now){return {format: 'quick-note-backup',schemaVersion: state.schemaVersion,exportedAt: now,notes: state.notes.map((note) => ({ ...note, labelIds: [...note.labelIds] })),labels: state.labels.map((label) => ({ ...label }))
};}export function p(now){return `quick-note-backup-${String(now).slice(0, 10)}.json`;}
