import { randomUUID } from 'crypto';
import type { SchemaOptions } from '@nestjs/mongoose';

// UUID string kept as the public identifier so the API contract does not change.
export const uuidProp = {
  type: String,
  default: () => randomUUID(),
  unique: true,
  immutable: true,
} as const;

export const schemaOptions = (options: SchemaOptions = {}): SchemaOptions => ({
  id: false,
  versionKey: false,
  ...options,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: Record<string, unknown>) => {
      delete ret._id;
      return ret;
    },
  },
});
