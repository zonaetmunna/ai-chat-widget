import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { ChatMessage } from '@/lib/types';

type MessageListProps = {
	messages: ChatMessage[];
	isStreaming: boolean;
	error: string | null;
};

const MessageList = ({ messages, isStreaming, error }: MessageListProps) => {
	const [isSpeaking, setIsSpeaking] = useState(false);
	const endRef = useRef<HTMLDivElement | null>(null);

	// The assistant reply starts empty and fills in token by token.
	const visible = messages.filter((message) => message.content);
	const isWaitingForFirstToken = isStreaming && !messages[messages.length - 1]?.content;

	useEffect(() => {
		endRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages, isWaitingForFirstToken, error]);

	const speak = (text: string) => {
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.onend = () => setIsSpeaking(false);
		utterance.onerror = () => setIsSpeaking(false);
		setIsSpeaking(true);
		window.speechSynthesis.speak(utterance);
	};

	return (
		<div className='pb-20'>
			{visible.map((message, index) => (
				<div
					key={index}
					className={`mb-2 flex items-start gap-2 rounded-lg p-2 text-sm break-words transition-all ${
						message.role === 'user'
							? 'bg-blue-100 self-end text-right flex-row-reverse'
							: 'bg-gray-200 self-start text-left'
					}`}>
					<Avatar className='h-6 w-6'>
						<AvatarFallback>{message.role === 'user' ? 'U' : 'AI'}</AvatarFallback>
					</Avatar>
					<div className='flex items-center gap-1'>
						<span className='whitespace-pre-wrap'>{message.content}</span>
						{message.role === 'assistant' && 'speechSynthesis' in window && (
							<button
								onClick={() => speak(message.content)}
								aria-label='Read aloud'
								className='text-gray-500 hover:text-gray-800 transition-all'
								disabled={isSpeaking}>
								<Volume2 className='w-4 h-4' />
							</button>
						)}
					</div>
				</div>
			))}
			{isWaitingForFirstToken && (
				<div className='flex items-center gap-2 mb-2 self-start'>
					<Avatar className='h-6 w-6'>
						<AvatarFallback>AI</AvatarFallback>
					</Avatar>
					<div className='bg-gray-200 text-gray-700 text-sm rounded-lg px-3 py-1 animate-pulse'>
						Typing...
					</div>
				</div>
			)}
			{error && <p className='mb-2 text-xs text-red-600'>{error}</p>}
			<div ref={endRef} />
		</div>
	);
};

export default MessageList;
