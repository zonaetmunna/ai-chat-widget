import type { ChatMessage } from '@/lib/types';
import ChatInput from './chatInput';
import MessageList from './messageList';

type ChatInterfaceProps = {
	messages: ChatMessage[];
	isStreaming: boolean;
	error: string | null;
	sendMessage: (text: string) => void;
};

const ChatInterface = ({ messages, isStreaming, error, sendMessage }: ChatInterfaceProps) => {
	return (
		<div className='flex-grow overflow-y-auto p-4 bg-muted relative'>
			<MessageList messages={messages} isStreaming={isStreaming} error={error} />
			<ChatInput onSend={sendMessage} disabled={isStreaming} />
		</div>
	);
};

export default ChatInterface;
