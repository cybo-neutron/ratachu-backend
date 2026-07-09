import { FastifyInstance } from 'fastify';
import {
  handleCreateUser,
  handleGetUserById,
  handleGetAllUsers,
  handleUpdateUser,
  handleDeleteUser,
} from '../controllers/user.controller';

export default async function userRoutes(fastify: FastifyInstance) {
  // GET /users - list all users with pagination
  fastify.get('/', handleGetAllUsers);

  // GET /users/:id - get user by id
  fastify.get('/:id', handleGetUserById);

  // POST /users - create a user
  fastify.post('/', handleCreateUser);

  // PATCH /users/:id - update a user
  fastify.patch('/:id', handleUpdateUser);

  // DELETE /users/:id - delete a user
  fastify.delete('/:id', handleDeleteUser);
}
