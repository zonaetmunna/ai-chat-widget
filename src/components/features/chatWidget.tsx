/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Phone, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChatIcon from './chatIcon';
import ChatInterface from './chatInterface';
import VoiceInterface from './voiceInterface';
import VideoInterface from './videoInterface';
import ChatWidgetHeader from './chatWidgetHeader'; // Import the new header
import messageSoundFile from '@/assets/message-receive-sound.mp3';

// Message Type
type Message = {
	text: string;
	sender: 'user' | 'bot';
};

const ChatWidget = () => {
	const [messages, setMessages] = useState<Message[]>([]);
	const [inputValue, setInputValue] = useState<string>('');
	const [isOpen, setIsOpen] = useState(false);
	const [isFullScreen, setIsFullScreen] = useState(false);
	const [mode, setMode] = useState<'chat' | 'voice' | 'video' | null>(null);
	const [showModes, setShowModes] = useState(false);
	const [isTyping, setIsTyping] = useState(false);
	const messageEndRef = useRef<HTMLDivElement | null>(null);
	const launcherRef = useRef<HTMLDivElement | null>(null);
	const menuRef = useRef<HTMLDivElement | null>(null);
	let hideTimeout: NodeJS.Timeout;

	//
	const [deviceId, setDeviceId] = useState('');
	const [isNewDevice, setIsNewDevice] = useState(false);
	const [conversationId, setConversationId] = useState('');
	const [senderId, setSenderId] = useState('');
	const [socket, setSocket] = useState(null);

	const messageSound = new Audio(messageSoundFile);

	console.log('Device ID:', deviceId, setDeviceId, deviceId, isNewDevice, setIsNewDevice, conversationId, senderId, socket, setSocket, setConversationId, setSenderId, setDeviceId);
	console.log('Is New Device:', isNewDevice);
	console.log('Conversation ID:', conversationId);
	console.log('Sender ID:', senderId);
	console.log('Socket:', socket, messageSound);
	

	useEffect(() => {
		messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages, isTyping]);

	const botResponse = () => {
		const responses = [
			"That's interesting!",
			'Can you tell me more?',
			"I'm here to help you.",
			'Sure, I can assist with that.',
			"Let's talk more about it.",
		];
		return responses[Math.floor(Math.random() * responses.length)];
	};

	const sendMessage = () => {
		if (inputValue.trim()) {
			const newUserMessage: Message = { text: inputValue.trim(), sender: 'user' };
			setMessages((prev) => [...prev, newUserMessage]);
			setInputValue('');
			setIsTyping(true);

			setTimeout(() => {
				const newBotMessage: Message = { text: botResponse(), sender: 'bot' as const };
				setMessages((prev) => [...prev, newBotMessage]);
				setIsTyping(false);
			}, 1500);
		}
	};

	const toggleWidget = () => {
		if (mode) {
			setIsOpen(!isOpen);
		} else {
			setShowModes(true);
		}
	};

	const toggleFullScreen = () => setIsFullScreen(!isFullScreen);

	const changeMode = (newMode: 'chat' | 'voice' | 'video') => {
		setMode(newMode);
		setIsOpen(true);
		setShowModes(false);
	};

	const handleMouseEnter = () => {
		clearTimeout(hideTimeout);
		setShowModes(true);
	};

	const handleMouseLeave = () => {
		hideTimeout = setTimeout(() => setShowModes(false), 500);
	};

	return (
		<>
			{!isOpen && (
				<div
					ref={launcherRef}
					className='fixed bottom-6 right-6 group'
					onMouseEnter={handleMouseEnter}
					onMouseLeave={handleMouseLeave}>
					<div
						ref={menuRef}
						className={`absolute bottom-16 right-0 mb-2 transition-opacity duration-300 ${
							showModes ? 'opacity-100 visible' : 'opacity-0 invisible'
						}`}
						onMouseEnter={handleMouseEnter}
						onMouseLeave={handleMouseLeave}>
						<div className='flex flex-col items-center gap-2 p-2 bg-white shadow-lg rounded-lg'>
							<Button
								size='sm'
								variant='outline'
								onClick={() => changeMode('chat')}
								className='flex items-center gap-1'>
								<MessageSquare className='h-4 w-4' /> Chat
							</Button>
							<Button
								size='sm'
								variant='outline'
								onClick={() => changeMode('voice')}
								className='flex items-center gap-1'>
								<Phone className='h-4 w-4' /> Voice
							</Button>
							<Button
								size='sm'
								variant='outline'
								onClick={() => changeMode('video')}
								className='flex items-center gap-1'>
								<Video className='h-4 w-4' /> Video
							</Button>
						</div>
					</div>

					<button
						onClick={toggleWidget}
						className='flex h-14 w-14 items-center justify-center rounded-full bg-[#295BFF] text-white shadow-lg cursor-pointer hover:bg-primary/80 transition-all'>
						<ChatIcon width={24} height={24} fill='white' />
					</button>
				</div>
			)}

			{isOpen && mode && (
				<div
					className={`fixed z-50 rounded-xl bg-white shadow-lg flex flex-col transition-all duration-300 ${
						isFullScreen
							? 'inset-0 m-auto w-full max-w-lg h-[70vh] max-h-[70vh]'
							: 'bottom-20 right-6 w-full max-w-sm h-[500px] max-h-[500px]'
					}`}>
					<ChatWidgetHeader
						isFullScreen={isFullScreen}
						toggleFullScreen={toggleFullScreen}
						toggleWidget={toggleWidget}
					/>
					{mode === 'chat' && (
						<ChatInterface
							messages={messages}
							sendMessage={sendMessage}
							isTyping={isTyping}
							inputValue={inputValue}
							setInputValue={setInputValue}
							messageEndRef={messageEndRef}
						/>
					)}
					{mode === 'voice' && <VoiceInterface onClose={toggleWidget} />}
					{mode === 'video' && <VideoInterface onClose={toggleWidget} />}
				</div>
			)}
		</>
	);
};

export default ChatWidget;
