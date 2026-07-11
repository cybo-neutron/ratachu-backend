import { FastifyInstance } from 'fastify';
import {
  handleCreateAccount,
  handleGetAccountById,
  handleGetAllAccounts,
  handleUpdateAccount,
  handleDeleteAccount,
  handleGetUserAccounts,
} from '../controllers/account.controller';
import { authenticationMiddleware } from '../middleware/auth.middleware';

export default async function accountRoutes(fastify: FastifyInstance) {
  // GET /accounts/user - list accounts associated with the logged in user
  fastify.get('/user', { preHandler: authenticationMiddleware }, handleGetUserAccounts);

  // POST /accounts - create a new account (authenticated)
  fastify.post('/', { preHandler: authenticationMiddleware }, handleCreateAccount);

  // Other CRUD endpoints (can be authenticated/public as needed)
  fastify.get('/', handleGetAllAccounts);
  fastify.get('/:id', handleGetAccountById);
  fastify.patch('/:id', handleUpdateAccount);
  fastify.delete('/:id', handleDeleteAccount);
}
