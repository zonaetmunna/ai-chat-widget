import { useState } from 'react';
import { useChat } from '@/hooks/useChat';
import type { WidgetConfig } from '@/lib/types';
import ChatInterface from './chatInterface';
import ChatLauncher, { type ChatMode } from './chatLauncher';
import ChatWidgetHeader from './chatWidgetHeader';
import VideoInterface from './videoInterface';
import VoiceInterface from './voiceInterface';

const ChatWidget = ({ apiUrl, title }: WidgetConfig) => {
	const [mode, setMode] = useState<ChatMode | null>(null);
	const [isFullScreen, setIsFullScreen] = useState(false);
	const chat = useChat(apiUrl);

	if (!mode) {
		return <ChatLauncher onSelectMode={setMode} />;
	}

	const close = () => setMode(null);

	return (
		<div
			className={`fixed z-50 rounded-xl bg-white shadow-lg flex flex-col transition-all duration-300 ${
				isFullScreen
					? 'inset-0 m-auto w-full max-w-lg h-[70vh] max-h-[70vh]'
					: 'bottom-20 right-6 w-[calc(100vw-3rem)] max-w-sm h-[min(500px,calc(100dvh-7rem))]'
			}`}>
			<ChatWidgetHeader
				title={title}
				isFullScreen={isFullScreen}
				toggleFullScreen={() => setIsFullScreen(!isFullScreen)}
				onClose={close}
			/>
			{mode === 'chat' && <ChatInterface {...chat} />}
			{mode === 'voice' && <VoiceInterface title={title} onClose={close} />}
			{mode === 'video' && <VideoInterface onClose={close} />}
		</div>
	);
};

export default ChatWidget;
