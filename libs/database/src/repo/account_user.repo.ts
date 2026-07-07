import { db } from '../db';
import {
  AccountUser,
  AccountUserInsertType,
  AccountUserSelectType,
} from '../schema/account_user.schema';
import { and, eq } from 'drizzle-orm';

export async function createAccountUser(
  data: AccountUserInsertType
): Promise<AccountUserSelectType> {
  const { accountId, userId, role, isActive } = data;

  const [accountUser] = await db
    .insert(AccountUser)
    .values({
      accountId,
      userId,
      role,
      isActive,
    })
    .returning();

  return accountUser;
}

export async function getAccountUserById(
  id: number
): Promise<AccountUserSelectType | null> {
  const result = await db
    .select()
    .from(AccountUser)
    .where(eq(AccountUser.id, id))
    .limit(1);

  if (result && result.length > 0) {
    return result[0];
  }
  return null;
}

export async function getAccountUsersByAccountId(
  accountId: number
): Promise<AccountUserSelectType[]> {
  return db
    .select()
    .from(AccountUser)
    .where(eq(AccountUser.accountId, accountId));
}

export async function getAccountUsersByUserId(
  userId: number
): Promise<AccountUserSelectType[]> {
  return db
    .select()
    .from(AccountUser)
    .where(eq(AccountUser.userId, userId));
}

export async function updateAccountUser(
  id: number,
  data: Partial<AccountUserInsertType>
): Promise<AccountUserSelectType | null> {
  const [accountUser] = await db
    .update(AccountUser)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(AccountUser.id, id))
    .returning();

  return accountUser || null;
}

export async function deleteAccountUser(id: number): Promise<boolean> {
  const result = await db
    .delete(AccountUser)
    .where(eq(AccountUser.id, id))
    .returning();

  return result.length > 0;
}
