import { echoReply } from './echo';
import type { ChatTurn } from './types';

// Llama 4 Scout is on the Workers AI free tier and handles chat well at a low neuron cost.
export const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';

// Returns the reply as an SSE stream of `data: {"response":"..."}` events.
// AI_PROVIDER=echo (the `echo` wrangler env) skips Workers AI, so local dev and tests need no Cloudflare login.
export async function streamReply(env: Env, messages: ChatTurn[]): Promise<ReadableStream> {
	if (env.AI_PROVIDER === 'echo') return echoReply(messages);
	if (!env.AI) {
		throw new Error('Workers AI binding is missing. Run `wrangler dev --env echo` or log in with `wrangler login`.');
	}

	// Workers AI already speaks SSE, so the stream is passed through as is.
	return (await env.AI.run(MODEL, {
		messages: [{ role: 'system', content: env.SYSTEM_PROMPT }, ...messages],
		stream: true,
		max_tokens: 1024,
	})) as ReadableStream;
}
