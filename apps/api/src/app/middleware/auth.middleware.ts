import { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import { logger } from "@ratachu/utils";

export async function authenticationMiddleware(
    request: FastifyRequest,
    reply: FastifyReply
) {
    try {
        const cookieHeader = request.headers.cookie;
        if (!cookieHeader) {
            return reply
                .status(401)
                .send({ message: 'Unauthorized: Missing session cookie' });
        }

        // Parse cookies manually
        const cookies = Object.fromEntries(
            cookieHeader.split(';').map((c) => {
                const parts = c.trim().split('=');
                return [parts[0], parts.slice(1).join('=')];
            })
        );
        const token = cookies['token'];

        if (!token) {
            return reply
                .status(401)
                .send({ message: 'Unauthorized: Missing auth token' });
        }

        // Using try-catch for jwt.verify specifically to handle expiration/malformed tokens
        let decodedToken: any;
        try {
            decodedToken = jwt.verify(token, process.env.JWT_SECRET as string);
        } catch (err) {
            return reply.status(401).send({ message: 'Unauthorized: Invalid token' });
        }

        if (!decodedToken || !decodedToken.userId) {
            return reply
                .status(401)
                .send({ message: 'Unauthorized: Malformed token payload' });
        }


        request.user = decodedToken;
    } catch (error: any) {
        logger.error('Error in authenticationMiddleware:', error);
        return reply.status(500).send({ message: 'Internal Server Error' });
    }
}