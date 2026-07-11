import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  createKnowledgeGroup,
  getKnowledgeGroupById,
  getAllKnowledgeGroups,
  updateKnowledgeGroup,
  deleteKnowledgeGroup,
} from '@ratachu/database';

export async function handleCreateKnowledgeGroup(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      name: z.string().min(1, 'Name is required'),
      description: z.string().optional(),
      createdBy: z.coerce.number().int().positive('createdBy must be a positive integer'),
      accountId: z.coerce.number().int().positive('accountId must be a positive integer'),

    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const group = await createKnowledgeGroup(parsed.data);
    return reply.status(201).send(group);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleGetKnowledgeGroupById(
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
    const group = await getKnowledgeGroupById(id);
    if (!group) {
      return reply.status(404).send({ error: 'Knowledge group not found' });
    }
    return reply.send(group);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleGetAllKnowledgeGroups(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().default(20),
      search: z.string().optional(),
      accountId: z.coerce.number().int().positive().optional(),
    });

    const parsed = schema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { page, limit, search, accountId } = parsed.data;
    const result = await getAllKnowledgeGroups({ page, limit, search, accountId });
    return reply.send(result);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleUpdateKnowledgeGroup(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      params: z.object({
        id: z.coerce.number().int().positive('ID must be a positive integer'),
      }),
      body: z.object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
      }),
    });

    const parsed = schema.safeParse({ params: request.params, body: request.body });
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data.params;
    const group = await updateKnowledgeGroup(id, parsed.data.body);
    if (!group) {
      return reply.status(404).send({ error: 'Knowledge group not found' });
    }
    return reply.send(group);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleDeleteKnowledgeGroup(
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
    const deleted = await deleteKnowledgeGroup(id);
    if (!deleted) {
      return reply.status(404).send({ error: 'Knowledge group not found' });
    }
    return reply.status(204).send();
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}
