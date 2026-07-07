import { db } from '../db';
import {
  Resource,
  ResourceInsertSchema,
  ResourceSchema,
} from '../schema/resource.schema';
import { and, eq, ilike, sql } from 'drizzle-orm';

export interface PaginatedResourcesParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedResourcesResult {
  resources: ResourceSchema[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function createResource(
  data: ResourceInsertSchema
): Promise<ResourceSchema> {
  const { name, description, isActive } = data;

  const [resource] = await db
    .insert(Resource)
    .values({
      name,
      description,
      isActive,
    })
    .returning();

  return resource;
}

export async function getResourceById({
  id,
  getOnlyActiveResource = true,
}: {
  id: number;
  getOnlyActiveResource?: boolean;
}): Promise<ResourceSchema | null> {
  const result = await db
    .select()
    .from(Resource)
    .where(
      getOnlyActiveResource
        ? and(eq(Resource.id, id), eq(Resource.isActive, true))
        : eq(Resource.id, id)
    )
    .limit(1);

  if (result && result.length > 0) {
    return result[0];
  }
  return null;
}

export async function getAllResources(
  params: PaginatedResourcesParams
): Promise<PaginatedResourcesResult> {
  const { page, limit, search } = params;
  const offset = (page - 1) * limit;

  const searchCondition = search
    ? ilike(Resource.name, `%${search}%`)
    : undefined;

  const [resources, countResult] = await Promise.all([
    db.select().from(Resource).where(searchCondition).limit(limit).offset(offset),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(Resource)
      .where(searchCondition),
  ]);

  const total = countResult[0]?.count ?? 0;

  return {
    resources,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function updateResource(
  id: number,
  data: Partial<ResourceInsertSchema>
): Promise<ResourceSchema | null> {
  const [resource] = await db
    .update(Resource)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(Resource.id, id))
    .returning();

  return resource || null;
}

export async function deleteResource(id: number): Promise<boolean> {
  const result = await db
    .delete(Resource)
    .where(eq(Resource.id, id))
    .returning();

  return result.length > 0;
}
