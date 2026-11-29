class E extends Error{constructor(c,m){super(m);this.code=c}}
export class ValidationError extends E{constructor(f,m){super('VALIDATION_ERROR',m);this.field=f}}
export class QuotaError extends E{constructor(m='Storage full.'){super('QUOTA_ERROR',m)}}
export class StorageUnavailableError extends E{constructor(m='Storage unavailable.'){super('STORAGE_UNAVAILABLE',m)}}
export class CorruptDataError extends E{constructor(m='Saved data unreadable.'){super('CORRUPT_DATA',m)}}
export class UnsupportedSchemaError extends E{constructor(m='Data from a newer version.'){super('UNSUPPORTED_SCHEMA',m)}}
export class MigrationError extends E{constructor(m='Migration failed.'){super('MIGRATION_ERROR',m)}}
export class SessionError extends E{constructor(m='Session failed.'){super('SESSION_ERROR',m)}}
