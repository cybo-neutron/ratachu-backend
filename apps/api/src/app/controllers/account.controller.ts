import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  createAccount,
  getAccountById,
  getAllAccounts,
  updateAccount,
  deleteAccount,
  createAccountUser,
  getAccountUsersByUserId,
} from '@ratachu/database';
import { logger } from '@ratachu/utils';

export async function handleGetUserAccounts(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const userId = request.user?.id;
    if (!userId) {
      return reply.status(401).send({ error: 'Unauthorized: Missing user' });
    }
    const accounts = await getAccountUsersByUserId(userId);
    return reply.send(accounts);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleCreateAccount(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      name: z.string().min(1, 'Name is required'),
      isActive: z.boolean().optional(),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }

    const account = await createAccount(parsed.data);

    // Automatically link the creator to the account with ADMIN role
    const userId = request.user?.id;
    if (userId) {
      await createAccountUser({
        accountId: account.id,
        userId: userId,
        role: 'admin',
        isActive: true,
      });
    }

    return reply.status(201).send(account);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}


export async function handleGetAccountById(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      id: z.coerce.number().int().positive('ID must be a positive integer'),
    });

    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data;
    const account = await getAccountById({ id });
    if (!account) {
      return reply.status(404).send({ error: 'Account not found' });
    }
    return reply.send(account);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleGetAllAccounts(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().default(20),
      search: z.string().optional(),
    });

    const parsed = schema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { page, limit, search } = parsed.data;
    const result = await getAllAccounts({ page, limit, search });
    return reply.send(result);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleUpdateAccount(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      params: z.object({
        id: z.coerce.number().int().positive('ID must be a positive integer'),
      }),
      body: z.object({
        name: z.string().min(1, 'Name is required').optional(),
        isActive: z.boolean().optional(),
      }),
    });

    const parsed = schema.safeParse({ params: request.params, body: request.body });
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data.params;
    const account = await updateAccount(id, parsed.data.body);
    if (!account) {
      return reply.status(404).send({ error: 'Account not found' });
    }
    return reply.send(account);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleDeleteAccount(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      id: z.coerce.number().int().positive('ID must be a positive integer'),
    });

    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data;
    const deleted = await deleteAccount(id);
    if (!deleted) {
      return reply.status(404).send({ error: 'Account not found' });
    }
    return reply.status(204).send();
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

