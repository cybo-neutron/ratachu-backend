import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  createUser,
  getUserById,
  getUserByEmail,
  getAllUsers,
  updateUser,
  deleteUser,
} from '@ratachu/database';

export async function handleCreateUser(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      firstName: z.string().min(1, 'First name is required'),
      lastName: z.string().min(1, 'Last name is required'),
      email: z.string().email('Invalid email address'),
      password: z.string().min(6, 'Password must be at least 6 characters'),
      avatarUrl: z.string().url().optional().or(z.literal('')),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const user = await createUser(parsed.data);
    return reply.status(201).send(user);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleGetUserById(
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
    const user = await getUserById({ id });
    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }
    return reply.send(user);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleGetUserByEmail(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      email: z.string().email('Invalid email address'),
    });

    const parsed = schema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { email } = parsed.data;
    const user = await getUserByEmail({ email });
    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }
    return reply.send(user);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleGetAllUsers(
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
    const result = await getAllUsers({ page, limit, search });
    return reply.send(result);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleUpdateUser(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      params: z.object({
        id: z.coerce.number().int().positive('ID must be a positive integer'),
      }),
      body: z.object({
        firstName: z.string().min(1).optional(),
        lastName: z.string().min(1).optional(),
        email: z.string().email().optional(),
        password: z.string().min(6).optional(),
        avatarUrl: z.string().url().optional().or(z.literal('')),
        isActive: z.boolean().optional(),
      }),
    });

    const parsed = schema.safeParse({ params: request.params, body: request.body });
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data.params;
    const user = await updateUser(id, parsed.data.body);
    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }
    return reply.send(user);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleDeleteUser(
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
    const deleted = await deleteUser(id);
    if (!deleted) {
      return reply.status(404).send({ error: 'User not found' });
    }
    return reply.status(204).send();
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}
