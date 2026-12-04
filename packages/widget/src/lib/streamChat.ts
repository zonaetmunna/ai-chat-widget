import type { ChatMessage } from './types';

// The worker forwards Workers AI server-sent events: `data: {"response":"..."}` lines, then `data: [DONE]`.
function parseEvent(line: string): string | null {
	if (!line.startsWith('data:')) return null;
	const data = line.slice(5).trim();
	if (!data || data === '[DONE]') return null;
	const event = JSON.parse(data) as { response?: string };
	return event.response ?? null;
}

export async function streamChat(
	apiUrl: string,
	messages: ChatMessage[],
	onToken: (token: string) => void,
	signal?: AbortSignal,
) {
	const res = await fetch(new URL('/chat', apiUrl), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ messages }),
		signal,
	});

	if (res.status === 429) throw new Error('Too many messages. Wait a minute and try again.');
	if (!res.ok || !res.body) throw new Error(`Chat request failed (${res.status})`);

	const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
	let buffer = '';

	while (true) {
		const { value, done } = await reader.read();
		if (done) break;

		buffer += value;
		const lines = buffer.split('\n');
		buffer = lines.pop() ?? '';

		for (const line of lines) {
			const token = parseEvent(line);
			if (token) onToken(token);
		}
	}
}
