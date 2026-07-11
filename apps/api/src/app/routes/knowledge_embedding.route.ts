import { FastifyInstance } from 'fastify';
import {
  handleCreateKnowledgeEmbedding,
  handleGetKnowledgeEmbeddingsBySource,
  handleDeleteKnowledgeEmbedding,
  handleDeleteKnowledgeEmbeddingsBySource,
} from '../controllers/knowledge_embedding.controller';

export default async function knowledgeEmbeddingRoutes(fastify: FastifyInstance) {
  fastify.post('/', handleCreateKnowledgeEmbedding);
  fastify.get('/source/:sourceId', handleGetKnowledgeEmbeddingsBySource);
  fastify.delete('/:id', handleDeleteKnowledgeEmbedding);
  fastify.delete('/source/:sourceId', handleDeleteKnowledgeEmbeddingsBySource);
}
