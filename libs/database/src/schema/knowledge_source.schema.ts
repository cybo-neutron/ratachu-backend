import { timestamps } from '../lib/timestamps';
import { pgTable, text, bigserial, pgEnum, bigint } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { number, z } from 'zod';
import { KnowledgeGroup } from './knowledge_group.schema';
import { jsonb } from 'drizzle-orm/pg-core';
import { User } from './user.schema';
import { Account } from './account.schema';


export const KnowledgeSourceTypeEnum = {
    PDF: 'pdf',
    VIDEO: 'video',
    WEBSITE: 'website',
    TEXT: 'text',
    OTHER: 'other',
} as const;

export const KnowledgeSourceType = pgEnum(
    'knowledge_source_type',
    Object.values(KnowledgeSourceTypeEnum) as [string, ...string[]]
);

export const KnowledgeSource = pgTable('knowledge_source', {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: text('name'),
    type: KnowledgeSourceType('type').notNull(),
    content: text('content'),
    url: text('url'),
    metadata: jsonb('metadata'),
    createdBy: bigint('created_by', { mode: 'number' }).notNull().references(() => User.id),
    accountId: bigint('account_id', { mode: 'number' }).notNull().references(() => Account.id),
    knowledgeGroupId: bigint('knowledge_group_id', { mode: 'number' }).notNull().references(() => KnowledgeGroup.id),
    ...timestamps,
});

const KnowledgeSourceSelectSchema = createSelectSchema(KnowledgeSource)
const KnowledgeSourceInsertSchema_ = createInsertSchema(KnowledgeSource)

export type KnowledgeSourceSchema = z.infer<typeof KnowledgeSourceSelectSchema>;
export type KnowledgeSourceInsertSchema = z.infer<typeof KnowledgeSourceInsertSchema_>;
