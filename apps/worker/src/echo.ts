import type { ChatTurn } from './types';

const encoder = new TextEncoder();
const TOKEN_DELAY_MS = 40;

function sseEvent(data: string): Uint8Array {
	return encoder.encode(`data: ${data}\n\n`);
}

// Replies with the user's last message, one word per event, in the same SSE format Workers AI uses.
// Lets the widget and worker be tested end to end without a Cloudflare account.
export function echoReply(messages: ChatTurn[], delayMs = TOKEN_DELAY_MS): ReadableStream<Uint8Array> {
	const lastUserMessage = messages.findLast((message) => message.role === 'user')?.content ?? '';
	const tokens = `Echo: ${lastUserMessage}`.split(/(?<=\s)/);

	return new ReadableStream({
		async start(controller) {
			for (const token of tokens) {
				controller.enqueue(sseEvent(JSON.stringify({ response: token })));
				if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
			}
			controller.enqueue(sseEvent('[DONE]'));
			controller.close();
		},
	});
}
