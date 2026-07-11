import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  createKnowledgeSource,
  getKnowledgeSourceById,
  getKnowledgeSourcesByGroupId,
  updateKnowledgeSource,
  deleteKnowledgeSource,
} from '@ratachu/database';
import { logger } from '@ratachu/utils';

export async function handleCreateKnowledgeSource(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      name: z.string().optional(),
      type: z.enum(['pdf', 'video', 'website', 'text', 'other']),
      content: z.string().optional(),
      url: z.url().optional().or(z.literal('')),
      metadata: z.object(z.any()).optional(),
      createdBy: z.coerce.number().int().positive('createdBy must be a positive integer'),
      knowledgeGroupId: z.coerce.number().int().positive('knowledgeGroupId must be a positive integer'),
      accountId: z.coerce.number().int().positive('accountId must be a positive integer'),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const source = await createKnowledgeSource(parsed.data as any);
    return reply.status(201).send(source);
  } catch (error: any) {
    logger.error(error)
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleGetKnowledgeSourceById(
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
    const source = await getKnowledgeSourceById(id);
    if (!source) {
      return reply.status(404).send({ error: 'Knowledge source not found' });
    }
    return reply.send(source);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleGetKnowledgeSourcesByGroup(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      groupId: z.coerce.number().int().positive('groupId must be a positive integer'),
    });

    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { groupId } = parsed.data;
    const sources = await getKnowledgeSourcesByGroupId(groupId);
    return reply.send(sources);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleUpdateKnowledgeSource(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      params: z.object({
        id: z.coerce.number().int().positive('ID must be a positive integer'),
      }),
      body: z.object({
        name: z.string().optional(),
        type: z.enum(['pdf', 'video', 'website', 'text', 'other']).optional(),
        content: z.string().optional(),
        url: z.url().optional().or(z.literal('')),
        metadata: z.object(z.any()).optional(),
        knowledgeGroupId: z.coerce.number().int().positive().optional(),
      }),
    });

    const parsed = schema.safeParse({ params: request.params, body: request.body });
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data.params;
    const source = await updateKnowledgeSource(id, parsed.data.body as any);
    if (!source) {
      return reply.status(404).send({ error: 'Knowledge source not found' });
    }
    return reply.send(source);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleDeleteKnowledgeSource(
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
    const deleted = await deleteKnowledgeSource(id);
    if (!deleted) {
      return reply.status(404).send({ error: 'Knowledge source not found' });
    }
    return reply.status(204).send();
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}
