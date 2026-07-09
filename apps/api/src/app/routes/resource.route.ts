import { FastifyInstance } from 'fastify';
import {
  handleCreateResource,
  handleGetResourceById,
  handleGetAllResources,
  handleUpdateResource,
  handleDeleteResource,
} from '../controllers/resource.controller';

export default async function resourceRoutes(fastify: FastifyInstance) {
  fastify.get('/', handleGetAllResources);

  fastify.get('/:id', handleGetResourceById);

  fastify.post('/', handleCreateResource);

  fastify.patch('/:id', handleUpdateResource);

  fastify.delete('/:id', handleDeleteResource);
}
