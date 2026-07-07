import { timestamps } from '../lib/timestamps';
import { boolean } from 'drizzle-orm/pg-core';
import { pgTable, varchar, text, bigserial, pgEnum } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';


export const Resource = pgTable('resource', {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    isActive: boolean('is_active').default(true).notNull(),
    ...timestamps,
});

const ResourceSelectSchema = createSelectSchema(Resource)
const ResourceInsertSchema_ = createInsertSchema(Resource)

export type ResourceSchema = z.infer<typeof ResourceSelectSchema>;
export type ResourceInsertSchema = z.infer<typeof ResourceInsertSchema_>;

