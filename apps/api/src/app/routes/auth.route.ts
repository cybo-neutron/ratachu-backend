import { FastifyInstance } from 'fastify';
import {
  handleRegister,
  handleLogin,
  handleLogout,
  handleMe,
} from '../controllers/auth.controller';

export default async function authRoutes(fastify: FastifyInstance) {
  // POST /auth/register - register a new user
  fastify.post('/register', handleRegister);

  // POST /auth/login - authenticate a user
  fastify.post('/login', handleLogin);

  // POST /auth/logout - end session
  fastify.post('/logout', handleLogout);

  // GET /auth/me - get current authenticated user profile
  fastify.get('/me', handleMe);
}
