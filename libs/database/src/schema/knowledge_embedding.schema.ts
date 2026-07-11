import { timestamps } from '../lib/timestamps';
import { pgTable, text, bigserial, bigint, jsonb, doublePrecision } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { KnowledgeGroup } from './knowledge_group.schema';
import { KnowledgeSource } from './knowledge_source.schema';
import { Account } from './account.schema';

export const KnowledgeEmbedding = pgTable('knowledge_embedding', {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    chunkId: text('chunk_id').notNull(),
    accountId: bigint('account_id', { mode: 'number' }).notNull().references(() => Account.id),
    knowledgeGroupId: bigint('knowledge_group_id', { mode: 'number' }).notNull().references(() => KnowledgeGroup.id),
    knowledgeSourceId: bigint('knowledge_source_id', { mode: 'number' }).notNull().references(() => KnowledgeSource.id),
    embeddingVector: doublePrecision('embedding_vector').array().notNull(),
    metadata: jsonb('metadata'),
    ...timestamps,
});

const KnowledgeEmbeddingSelectSchema = createSelectSchema(KnowledgeEmbedding);
const KnowledgeEmbeddingInsertSchema_ = createInsertSchema(KnowledgeEmbedding);

export type KnowledgeEmbeddingSchema = z.infer<typeof KnowledgeEmbeddingSelectSchema>;
export type KnowledgeEmbeddingInsertSchema = z.infer<typeof KnowledgeEmbeddingInsertSchema_>;