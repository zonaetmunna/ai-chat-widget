import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2, X } from 'lucide-react';

interface ChatWidgetHeaderProps {
	title: string;
	isFullScreen: boolean;
	toggleFullScreen: () => void;
	onClose: () => void;
}

const ChatWidgetHeader = ({
	title,
	isFullScreen,
	toggleFullScreen,
	onClose,
}: ChatWidgetHeaderProps) => {
	return (
		<div className='flex items-center justify-between bg-(--widget-accent) p-4 rounded-t-xl text-white shadow-md'>
			<div className='flex items-center gap-3'>
				<Avatar className='h-10 w-10 border-2 border-white shadow-sm'>
					<AvatarFallback>AI</AvatarFallback>
				</Avatar>
				<div>
					<h3 className='text-base font-semibold'>{title}</h3>
					<p className='text-xs text-gray-200'>Your smart assistant</p>
				</div>
			</div>
			<div className='flex items-center gap-2'>
				<Button onClick={toggleFullScreen} variant='ghost' size='icon' aria-label='Toggle full screen'>
					{isFullScreen ? (
						<Minimize2 className='text-white transition-transform hover:scale-105' />
					) : (
						<Maximize2 className='text-white transition-transform hover:scale-105' />
					)}
				</Button>
				<Button onClick={onClose} variant='ghost' size='icon' aria-label='Close chat'>
					<X className='text-white transition-transform hover:scale-105' />
				</Button>
			</div>
		</div>
	);
};

export default ChatWidgetHeader;
