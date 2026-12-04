import { useRef, useState } from 'react';
import { MessageSquare, Phone, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChatIcon from './chatIcon';

export type ChatMode = 'chat' | 'voice' | 'video';

const modes = [
	{ mode: 'chat', label: 'Chat', Icon: MessageSquare },
	{ mode: 'voice', label: 'Voice', Icon: Phone },
	{ mode: 'video', label: 'Video', Icon: Video },
] as const;

const ChatLauncher = ({ onSelectMode }: { onSelectMode: (mode: ChatMode) => void }) => {
	const [showModes, setShowModes] = useState(false);
	const hideTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	const handleMouseEnter = () => {
		clearTimeout(hideTimeout.current);
		setShowModes(true);
	};

	const handleMouseLeave = () => {
		hideTimeout.current = setTimeout(() => setShowModes(false), 500);
	};

	return (
		<div className='fixed bottom-6 right-6 z-50' onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
			<div
				className={`absolute bottom-16 right-0 mb-2 transition-opacity duration-300 ${
					showModes ? 'opacity-100 visible' : 'opacity-0 invisible'
				}`}>
				<div className='flex flex-col items-center gap-2 p-2 bg-white shadow-lg rounded-lg'>
					{modes.map(({ mode, label, Icon }) => (
						<Button
							key={mode}
							size='sm'
							variant='outline'
							onClick={() => onSelectMode(mode)}
							className='flex w-full items-center gap-1'>
							<Icon className='h-4 w-4' /> {label}
						</Button>
					))}
				</div>
			</div>

			<button
				onClick={() => setShowModes(true)}
				aria-label='Open chat'
				className='flex h-14 w-14 items-center justify-center rounded-full bg-(--widget-accent) text-white shadow-lg cursor-pointer hover:bg-(--widget-accent)/85 transition-all'>
				<ChatIcon width={24} height={24} fill='white' />
			</button>
		</div>
	);
};

export default ChatLauncher;
