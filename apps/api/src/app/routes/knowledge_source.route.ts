import { FastifyInstance } from 'fastify';
import {
  handleCreateKnowledgeSource,
  handleGetKnowledgeSourceById,
  handleGetKnowledgeSourcesByGroup,
  handleUpdateKnowledgeSource,
  handleDeleteKnowledgeSource,
} from '../controllers/knowledge_source.controller';

export default async function knowledgeSourceRoutes(fastify: FastifyInstance) {
  fastify.get('/:groupId/sources', handleGetKnowledgeSourcesByGroup);

  fastify.get('/:id', handleGetKnowledgeSourceById);

  fastify.post('/', handleCreateKnowledgeSource);

  fastify.patch('/:id', handleUpdateKnowledgeSource);

  fastify.delete('/:id', handleDeleteKnowledgeSource);
}
