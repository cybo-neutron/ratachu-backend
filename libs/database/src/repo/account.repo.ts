import { db } from '../db';
import {
  Account,
  AccountInsertType,
  AccountSelectType,
} from '../schema/account.schema';
import { and, eq, ilike, sql } from 'drizzle-orm';

export interface PaginatedAccountsParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedAccountsResult {
  accounts: AccountSelectType[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function createAccount(
  accountData: AccountInsertType
): Promise<AccountSelectType> {
  const { name, isActive } = accountData;

  const [account] = await db
    .insert(Account)
    .values({
      name,
      isActive,
    })
    .returning();

  return account;
}

export async function getAccountById({
  id,
  getOnlyActiveAccount = true,
}: {
  id: number;
  getOnlyActiveAccount?: boolean;
}): Promise<AccountSelectType | null> {
  const account = await db
    .select()
    .from(Account)
    .where(
      getOnlyActiveAccount
        ? and(eq(Account.id, id), eq(Account.isActive, true))
        : eq(Account.id, id)
    )
    .limit(1);
  if (account && account.length > 0) {
    return account[0];
  }
  return null;
}

export async function getAllAccounts(
  params: PaginatedAccountsParams
): Promise<PaginatedAccountsResult> {
  const { page, limit, search } = params;
  const offset = (page - 1) * limit;

  const searchCondition = search
    ? ilike(Account.name, `%${search}%`)
    : undefined;

  const [accounts, countResult] = await Promise.all([
    db.select().from(Account).where(searchCondition).limit(limit).offset(offset),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(Account)
      .where(searchCondition),
  ]);

  const total = countResult[0]?.count ?? 0;

  return {
    accounts,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function updateAccount(
  id: number,
  accountData: Partial<AccountInsertType>
): Promise<AccountSelectType | null> {
  const [account] = await db
    .update(Account)
    .set({
      ...accountData,
      updatedAt: new Date(),
    })
    .where(eq(Account.id, id))
    .returning();

  return account || null;
}

export async function deleteAccount(id: number): Promise<boolean> {
  const result = await db.delete(Account).where(eq(Account.id, id)).returning();
  return result.length > 0;
}
