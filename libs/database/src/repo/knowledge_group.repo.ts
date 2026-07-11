import { db } from '../db';
import {
  KnowledgeGroup,
  KnowledgeGroupInsertSchema,
  KnowledgeGroupSchema,
} from '../schema/knowledge_group.schema';
import { eq, ilike, sql, and } from 'drizzle-orm';

export interface PaginatedKnowledgeGroupsParams {
  page: number;
  limit: number;
  search?: string;
  accountId?: number;
}

export interface PaginatedKnowledgeGroupsResult {
  knowledgeGroups: KnowledgeGroupSchema[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function createKnowledgeGroup(
  data: KnowledgeGroupInsertSchema
): Promise<KnowledgeGroupSchema> {
  const { name, description, createdBy,accountId } = data;

  const [group] = await db
    .insert(KnowledgeGroup)
    .values({
      name,
      description,
      createdBy,
      accountId
    })
    .returning();

  return group;
}

export async function getKnowledgeGroupById(
  id: number
): Promise<KnowledgeGroupSchema | null> {
  const result = await db
    .select()
    .from(KnowledgeGroup)
    .where(eq(KnowledgeGroup.id, id))
    .limit(1);

  if (result && result.length > 0) {
    return result[0];
  }
  return null;
}

export async function getAllKnowledgeGroups(
  params: PaginatedKnowledgeGroupsParams
): Promise<PaginatedKnowledgeGroupsResult> {
  const { page, limit, search, accountId } = params;
  const offset = (page - 1) * limit;

  const searchCondition = search
    ? ilike(KnowledgeGroup.name, `%${search}%`)
    : undefined;

  const conditions = [];
  if (searchCondition) conditions.push(searchCondition);
  if (accountId !== undefined) conditions.push(eq(KnowledgeGroup.accountId, accountId));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [knowledgeGroups, countResult] = await Promise.all([
    db.select().from(KnowledgeGroup).where(whereClause).limit(limit).offset(offset),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(KnowledgeGroup)
      .where(whereClause),
  ]);

  const total = countResult[0]?.count ?? 0;

  return {
    knowledgeGroups,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function updateKnowledgeGroup(
  id: number,
  data: Partial<KnowledgeGroupInsertSchema>
): Promise<KnowledgeGroupSchema | null> {
  const [group] = await db
    .update(KnowledgeGroup)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(KnowledgeGroup.id, id))
    .returning();

  return group || null;
}

export async function deleteKnowledgeGroup(id: number): Promise<boolean> {
  const result = await db
    .delete(KnowledgeGroup)
    .where(eq(KnowledgeGroup.id, id))
    .returning();

  return result.length > 0;
}
