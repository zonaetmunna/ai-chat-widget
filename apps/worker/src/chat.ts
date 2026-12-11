import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { streamReply } from './ai';

const chatRequest = z.object({
	messages: z
		.array(
			z.object({
				role: z.enum(['user', 'assistant']),
				content: z.string().min(1).max(4000),
			}),
		)
		.min(1)
		.max(20),
});

export const chat = new Hono<{ Bindings: Env }>();

chat.post('/', zValidator('json', chatRequest), async (c) => {
	const { messages } = c.req.valid('json');
	const stream = await streamReply(c.env, messages);

	return c.body(stream, 200, {
		'Content-Type': 'text/event-stream',
		'Cache-Control': 'no-cache',
	});
});
