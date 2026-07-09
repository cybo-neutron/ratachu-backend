import { FastifyInstance } from 'fastify';
import {
  handleCreateKnowledgeGroup,
  handleGetKnowledgeGroupById,
  handleGetAllKnowledgeGroups,
  handleUpdateKnowledgeGroup,
  handleDeleteKnowledgeGroup,
} from '../controllers/knowledge_group.controller';

export default async function knowledgeGroupRoutes(fastify: FastifyInstance) {
  // GET /knowledge-groups - list all knowledge groups with pagination
  fastify.get('/', handleGetAllKnowledgeGroups);

  // GET /knowledge-groups/:id - get knowledge group by id
  fastify.get('/:id', handleGetKnowledgeGroupById);

  // POST /knowledge-groups - create a knowledge group
  fastify.post('/', handleCreateKnowledgeGroup);

  // PATCH /knowledge-groups/:id - update a knowledge group
  fastify.patch('/:id', handleUpdateKnowledgeGroup);

  // DELETE /knowledge-groups/:id - delete a knowledge group
  fastify.delete('/:id', handleDeleteKnowledgeGroup);
}
