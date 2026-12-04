import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';

// Llama 4 Scout is on the Workers AI free tier and handles chat well at a low neuron cost.
const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';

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

	// Workers AI already speaks SSE (`data: {"response":"..."}`), so the stream is passed through as is.
	const stream = (await c.env.AI.run(MODEL, {
		messages: [{ role: 'system', content: c.env.SYSTEM_PROMPT }, ...messages],
		stream: true,
		max_tokens: 1024,
	})) as ReadableStream;

	return c.body(stream, 200, {
		'Content-Type': 'text/event-stream',
		'Cache-Control': 'no-cache',
	});
});
