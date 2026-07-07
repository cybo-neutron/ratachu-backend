import { timestamps } from '../lib/timestamps';
import { pgTable, text, bigserial, pgEnum } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';


export const KnowledgeGroup = pgTable('knowledge_group', {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    ...timestamps,
});

const KnowledgeGroupSelectSchema = createSelectSchema(KnowledgeGroup)
const KnowledgeGroupInsertSchema_ = createInsertSchema(KnowledgeGroup)

export type KnowledgeGroupSchema = z.infer<typeof KnowledgeGroupSelectSchema>;
export type KnowledgeGroupInsertSchema = z.infer<typeof KnowledgeGroupInsertSchema_>;
