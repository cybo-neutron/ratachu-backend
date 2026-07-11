import { FastifyInstance } from 'fastify';
import authRoutes from './auth.route';
import userRoutes from './user.route';
import accountRoutes from './account.route';
import knowledgeGroupRoutes from './knowledge_group.route';
import knowledgeSourceRoutes from './knowledge_source.route';
import resourceRoutes from './resource.route';
import knowledgeEmbeddingRoutes from './knowledge_embedding.route';


export default async function (fastify: FastifyInstance) {
  fastify.register(userRoutes, {
    prefix: '/v1/users',
  });

  fastify.register(authRoutes, {
    prefix: '/v1/auth',
  });

  fastify.register(accountRoutes, {
    prefix: '/v1/accounts',
  });

  fastify.register(knowledgeGroupRoutes, {
    prefix: '/v1/knowledge-groups',
  });

  fastify.register(knowledgeSourceRoutes, {
    prefix: '/v1/knowledge-sources',
  });

  fastify.register(resourceRoutes, {
    prefix: '/v1/resources',
  });

  fastify.register(knowledgeEmbeddingRoutes, {
    prefix: '/v1/knowledge-embeddings',
  });




  fastify.get('/', async function () {
    return { message: 'Hello from ratachu api' };
  });
}
