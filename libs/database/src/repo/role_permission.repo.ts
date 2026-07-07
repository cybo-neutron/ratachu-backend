import { db } from '../db';
import {
  RolePermission,
  RolePermissionInsertSchema,
  RolePermissionSchema,
} from '../schema/role_permission.schema';
import { eq } from 'drizzle-orm';

export async function createRolePermission(
  data: RolePermissionInsertSchema
): Promise<RolePermissionSchema> {
  const { id, accountId, resourceId, role, permission } = data;

  const [perm] = await db
    .insert(RolePermission)
    .values({
      id,
      accountId,
      resourceId,
      role,
      permission,
    })
    .returning();

  return perm;
}

export async function getRolePermissionById(
  id: string
): Promise<RolePermissionSchema | null> {
  const result = await db
    .select()
    .from(RolePermission)
    .where(eq(RolePermission.id, id))
    .limit(1);

  if (result && result.length > 0) {
    return result[0];
  }
  return null;
}

export async function getRolePermissionsByAccountId(
  accountId: number
): Promise<RolePermissionSchema[]> {
  return db
    .select()
    .from(RolePermission)
    .where(eq(RolePermission.accountId, accountId));
}

export async function updateRolePermission(
  id: string,
  data: Partial<RolePermissionInsertSchema>
): Promise<RolePermissionSchema | null> {
  const [perm] = await db
    .update(RolePermission)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(RolePermission.id, id))
    .returning();

  return perm || null;
}

export async function deleteRolePermission(id: string): Promise<boolean> {
  const result = await db
    .delete(RolePermission)
    .where(eq(RolePermission.id, id))
    .returning();

  return result.length > 0;
}
