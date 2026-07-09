import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  createResource,
  getResourceById,
  getAllResources,
  updateResource,
  deleteResource,
} from '@ratachu/database';

export async function handleCreateResource(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      name: z.string().min(1, 'Name is required'),
      description: z.string().optional(),
      isActive: z.boolean().optional(),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const resource = await createResource(parsed.data);
    return reply.status(201).send(resource);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleGetResourceById(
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
    const resource = await getResourceById({ id });
    if (!resource) {
      return reply.status(404).send({ error: 'Resource not found' });
    }
    return reply.send(resource);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleGetAllResources(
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
    const result = await getAllResources({ page, limit, search });
    return reply.send(result);
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleUpdateResource(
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
        description: z.string().optional(),
        isActive: z.boolean().optional(),
      }),
    });

    const parsed = schema.safeParse({ params: request.params, body: request.body });
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data.params;
    const resource = await updateResource(id, parsed.data.body);
    if (!resource) {
      return reply.status(404).send({ error: 'Resource not found' });
    }
    return reply.send(resource);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleDeleteResource(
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
    const deleted = await deleteResource(id);
    if (!deleted) {
      return reply.status(404).send({ error: 'Resource not found' });
    }
    return reply.status(204).send();
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}
