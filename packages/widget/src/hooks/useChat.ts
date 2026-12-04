import { useEffect, useRef, useState } from 'react';
import messageSoundFile from '@/assets/message-receive-sound.mp3';
import { streamChat } from '@/lib/streamChat';
import type { ChatMessage } from '@/lib/types';

// Only the most recent turns go to the worker; it rejects longer histories anyway.
const HISTORY_LIMIT = 20;

export function useChat(apiUrl: string) {
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [isStreaming, setIsStreaming] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const abortRef = useRef<AbortController | null>(null);

	useEffect(() => () => abortRef.current?.abort(), []);

	const appendToReply = (token: string) => {
		setMessages((prev) => {
			const last = prev[prev.length - 1];
			return [...prev.slice(0, -1), { ...last, content: last.content + token }];
		});
	};

	const sendMessage = async (text: string) => {
		const content = text.trim();
		if (!content || isStreaming) return;

		const history = [...messages, { role: 'user' as const, content }].slice(-HISTORY_LIMIT);
		setMessages((prev) => [...prev, { role: 'user', content }, { role: 'assistant', content: '' }]);
		setError(null);
		setIsStreaming(true);

		const controller = new AbortController();
		abortRef.current = controller;

		try {
			await streamChat(apiUrl, history, appendToReply, controller.signal);
			new Audio(messageSoundFile).play().catch(() => {});
		} catch (err) {
			if (controller.signal.aborted) return;
			setError(err instanceof Error ? err.message : 'Something went wrong');
			setMessages((prev) => (prev[prev.length - 1]?.content ? prev : prev.slice(0, -1)));
		} finally {
			setIsStreaming(false);
		}
	};

	return { messages, isStreaming, error, sendMessage };
}
