import { FastifyInstance } from 'fastify';
import authRoutes from './auth.route';
import userRoutes from './user.route';
import knowledgeGroupRoutes from './knowledge_group.route';
import knowledgeSourceRoutes from './knowledge_source.route';
import resourceRoutes from './resource.route';

// export default async function (fastify: FastifyInstance) {
//   // Register all the sub-routes
//   await fastify.register(authRoutes);
//   await fastify.register(userRoutes);
//   await fastify.register(knowledgeGroupRoutes);
//   await fastify.register(knowledgeSourceRoutes);
//   await fastify.register(resourceRoutes);

//   fastify.get('/', async function () {
//     return {
//       routes: [
//         '/auth',
//         '/users',
//         '/knowledge-groups',
//         '/knowledge-sources',
//         '/resources',
//       ],
//     };
//   });
// }

export default async function (fastify: FastifyInstance) {
  fastify.register(userRoutes, {
    prefix: '/v1/users',
  });

  fastify.register(authRoutes, {
    prefix: '/v1/auth',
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




  fastify.get('/', async function () {
    return { message: 'Hello from ratachu api' };
  });
}
