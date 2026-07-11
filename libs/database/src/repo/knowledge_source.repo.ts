import { logger } from '@ratachu/utils';
import { db } from '../db';
import {
  KnowledgeSource,
  KnowledgeSourceInsertSchema,
  KnowledgeSourceSchema,
} from '../schema/knowledge_source.schema';
import { eq } from 'drizzle-orm';

export async function createKnowledgeSource(
  data: KnowledgeSourceInsertSchema
): Promise<KnowledgeSourceSchema> {
  const { name, type, content, url, metadata, knowledgeGroupId, accountId, createdBy } = data;
  logger.info({
     name, type, content, url, metadata, knowledgeGroupId, accountId, createdBy 
  })

  const [source] = await db
    .insert(KnowledgeSource)
    .values({
      name,
      type,
      content,
      url,
      metadata,
      knowledgeGroupId,
      accountId,
      createdBy
    })
    .returning();

  return source;
}

export async function getKnowledgeSourceById(
  id: number
): Promise<KnowledgeSourceSchema | null> {
  const result = await db
    .select()
    .from(KnowledgeSource)
    .where(eq(KnowledgeSource.id, id))
    .limit(1);

  if (result && result.length > 0) {
    return result[0];
  }
  return null;
}

export async function getKnowledgeSourcesByGroupId(
  groupId: number
): Promise<KnowledgeSourceSchema[]> {
  return db
    .select()
    .from(KnowledgeSource)
    .where(eq(KnowledgeSource.knowledgeGroupId, groupId));
}

export async function updateKnowledgeSource(
  id: number,
  data: Partial<KnowledgeSourceInsertSchema>
): Promise<KnowledgeSourceSchema | null> {
  const [source] = await db
    .update(KnowledgeSource)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(KnowledgeSource.id, id))
    .returning();

  return source || null;
}

export async function deleteKnowledgeSource(id: number): Promise<boolean> {
  const result = await db
    .delete(KnowledgeSource)
    .where(eq(KnowledgeSource.id, id))
    .returning();

  return result.length > 0;
}
