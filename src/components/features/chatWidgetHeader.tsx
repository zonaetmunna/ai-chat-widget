// components/ChatWidgetHeader.tsx
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2, X } from 'lucide-react';

interface ChatWidgetHeaderProps {
	isFullScreen: boolean;
	toggleFullScreen: () => void;
	toggleWidget: () => void;
}

const ChatWidgetHeader = ({
	isFullScreen,
	toggleFullScreen,
	toggleWidget,
}: ChatWidgetHeaderProps) => {
	return (
		<div className='flex items-center justify-between bg-[#295BFF] p-4 rounded-t-xl text-white shadow-md'>
			<div className='flex items-center gap-3'>
				<Avatar className='h-10 w-10 border-2 border-white shadow-sm'>
					<AvatarImage src='/bot-avatar.png' alt='Bot' />
					<AvatarFallback>AI</AvatarFallback>
				</Avatar>
				<div>
					<h3 className='text-base font-semibold'>Qdesk AI</h3>
					<p className='text-xs text-gray-200'>Your smart assistant</p>
				</div>
			</div>
			<div className='flex items-center gap-2'>
				<Button onClick={toggleFullScreen} variant='ghost' size='icon'>
					{isFullScreen ? (
						<Minimize2 className='text-white transition-transform hover:scale-105' />
					) : (
						<Maximize2 className='text-white transition-transform hover:scale-105' />
					)}
				</Button>
				<Button onClick={toggleWidget} variant='ghost' size='icon'>
					<X className='text-white transition-transform hover:scale-105' />
				</Button>
			</div>
		</div>
	);
};

export default ChatWidgetHeader;
