import { readTokens } from './sse';
import type { ChatMessage } from './types';

// `{api-url}/chat`, keeping any path in api-url (e.g. https://example.com/widget-api).
export function chatUrl(apiUrl: string): URL {
	return new URL('chat', apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`);
}

export async function streamChat(
	apiUrl: string,
	messages: ChatMessage[],
	onToken: (token: string) => void,
	signal?: AbortSignal,
) {
	const res = await fetch(chatUrl(apiUrl), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ messages }),
		signal,
	});

	if (res.status === 429) throw new Error('Too many messages. Wait a minute and try again.');
	if (!res.ok || !res.body) throw new Error(`Chat request failed (${res.status})`);

	for await (const token of readTokens(res.body)) {
		onToken(token);
	}
}
