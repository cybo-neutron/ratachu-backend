import { timestamps } from '../lib/timestamps';
import { pgTable, text, bigserial, bigint } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { User } from './user.schema';
import { Account } from './account.schema';


export const KnowledgeGroup = pgTable('knowledge_group', {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    accountId: bigint('account_id', { mode: 'number' }).notNull().references(() => Account.id),
    createdBy: bigint('created_by', { mode: 'number' }).notNull().references(() => User.id),
    ...timestamps,
});

const KnowledgeGroupSelectSchema = createSelectSchema(KnowledgeGroup)
const KnowledgeGroupInsertSchema_ = createInsertSchema(KnowledgeGroup)

export type KnowledgeGroupSchema = z.infer<typeof KnowledgeGroupSelectSchema>;
export type KnowledgeGroupInsertSchema = z.infer<typeof KnowledgeGroupInsertSchema_>;
