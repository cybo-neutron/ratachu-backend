import { timestamps } from '../lib/timestamps';
import { boolean } from 'drizzle-orm/pg-core';
import { pgTable, varchar, text, bigserial, pgEnum } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { Account } from './account.schema';
import { bigint } from 'drizzle-orm/pg-core';
import { uuid } from 'drizzle-orm/pg-core';
import { Resource } from './resource.schema';
import { AccountUserRole } from './account_user.schema';
import { jsonb } from 'drizzle-orm/pg-core';


export const RolePermission = pgTable('role_permission', {
    id: uuid('id').primaryKey(),
    accountId: bigint('account_id', { mode: 'number' }).notNull().references(() => Account.id),
    resourceId: bigint('resource_id', { mode: 'number' }).notNull().references(() => Resource.id),
    role: AccountUserRole('role').notNull(),
    permission: jsonb('permission'),
    ...timestamps,
});

const RolePermissionSelectSchema = createSelectSchema(RolePermission)
const RolePermissionInsertSchema_ = createInsertSchema(RolePermission)

export type RolePermissionSchema = z.infer<typeof RolePermissionSelectSchema>;
export type RolePermissionInsertSchema = z.infer<typeof RolePermissionInsertSchema_>;

