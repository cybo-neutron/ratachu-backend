import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  createKnowledgeEmbedding,
  getKnowledgeEmbeddingsBySourceId,
  deleteKnowledgeEmbedding,
  deleteKnowledgeEmbeddingsBySourceId,
} from '@ratachu/database';
import { logger } from '@ratachu/utils';

export async function handleCreateKnowledgeEmbedding(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      chunkId: z.string().min(1, 'chunkId is required'),
      accountId: z.coerce.number().int().positive('accountId must be a positive integer'),
      knowledgeGroupId: z.coerce.number().int().positive('knowledgeGroupId must be a positive integer'),
      knowledgeSourceId: z.coerce.number().int().positive('knowledgeSourceId must be a positive integer'),
      embeddingVector: z.array(z.number()),
      metadata: z.record(z.string(), z.any()).optional(),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const embedding = await createKnowledgeEmbedding(parsed.data as any);
    return reply.status(201).send(embedding);
  } catch (error: any) {
    logger.error(error);
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleGetKnowledgeEmbeddingsBySource(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      sourceId: z.coerce.number().int().positive('sourceId must be a positive integer'),
    });

    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { sourceId } = parsed.data;
    const embeddings = await getKnowledgeEmbeddingsBySourceId(sourceId);
    return reply.send(embeddings);
  } catch (error: any) {
    logger.error(error);
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleDeleteKnowledgeEmbedding(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      id: z.coerce.number().int().positive('id must be a positive integer'),
    });

    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { id } = parsed.data;
    const deleted = await deleteKnowledgeEmbedding(id);
    if (!deleted) {
      return reply.status(404).send({ error: 'Knowledge embedding not found' });
    }
    return reply.status(204).send();
  } catch (error: any) {
    logger.error(error);
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleDeleteKnowledgeEmbeddingsBySource(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      sourceId: z.coerce.number().int().positive('sourceId must be a positive integer'),
    });

    const parsed = schema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }
    const { sourceId } = parsed.data;
    await deleteKnowledgeEmbeddingsBySourceId(sourceId);
    return reply.status(204).send();
  } catch (error: any) {
    logger.error(error);
    return reply.status(500).send({ error: error.message });
  }
}
