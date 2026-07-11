import { db } from '../db';
import {
  KnowledgeEmbedding,
  KnowledgeEmbeddingInsertSchema,
  KnowledgeEmbeddingSchema,
} from '../schema/knowledge_embedding.schema';
import { eq } from 'drizzle-orm';

export async function createKnowledgeEmbedding(
  data: KnowledgeEmbeddingInsertSchema
): Promise<KnowledgeEmbeddingSchema> {
  const { chunkId, accountId, knowledgeGroupId, knowledgeSourceId, embeddingVector, metadata } = data;

  const [embedding] = await db
    .insert(KnowledgeEmbedding)
    .values({
      chunkId,
      accountId,
      knowledgeGroupId,
      knowledgeSourceId,
      embeddingVector,
      metadata,
    })
    .returning();

  return embedding;
}

export async function getKnowledgeEmbeddingsBySourceId(
  sourceId: number
): Promise<KnowledgeEmbeddingSchema[]> {
  return db
    .select()
    .from(KnowledgeEmbedding)
    .where(eq(KnowledgeEmbedding.knowledgeSourceId, sourceId));
}

export async function deleteKnowledgeEmbeddingsBySourceId(
  sourceId: number
): Promise<boolean> {
  const result = await db
    .delete(KnowledgeEmbedding)
    .where(eq(KnowledgeEmbedding.knowledgeSourceId, sourceId))
    .returning();

  return result.length > 0;
}

export async function deleteKnowledgeEmbedding(
  id: number
): Promise<boolean> {
  const result = await db
    .delete(KnowledgeEmbedding)
    .where(eq(KnowledgeEmbedding.id, id))
    .returning();

  return result.length > 0;
}
