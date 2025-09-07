import { useState } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { SendHorizonal, Volume2, Mic, MicOff } from 'lucide-react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

type Message = {
	text: string;
	sender: 'user' | 'bot';
};

const ChatInterface = ({
	messages,
	sendMessage,
	isTyping,
	inputValue,
	setInputValue,
	messageEndRef,
}: {
	messages: Message[];
	sendMessage: () => void;
	isTyping: boolean;
	inputValue: string;
	setInputValue: (value: string) => void;
	messageEndRef: React.RefObject<HTMLDivElement | null>;
}) => {
	const [isSpeaking, setIsSpeaking] = useState(false);
	const [isListening, setIsListening] = useState(false); // Track if the mic is listening
	const { transcript, listening, resetTranscript } = useSpeechRecognition();

	// Check if browser supports speech recognition
	if (!SpeechRecognition.browserSupportsSpeechRecognition()) {
		alert("Your browser doesn't support speech recognition. Please try using Google Chrome.");
	}

	// Play audio for AI responses
	const playAudio = (text: string) => {
		if ('speechSynthesis' in window) {
			const utterance = new SpeechSynthesisUtterance(text);
			setIsSpeaking(true);

			utterance.onend = () => setIsSpeaking(false);
			utterance.onerror = () => setIsSpeaking(false);

			window.speechSynthesis.speak(utterance);
		} else {
			alert("Your browser doesn't support speech synthesis.");
		}
	};

	// Handle voice input
	const handleVoiceInput = () => {
		if (isListening) {
			SpeechRecognition.stopListening();
			setIsListening(false);
		} else {
			resetTranscript(); // Clear previous transcript
			setIsListening(true);
			SpeechRecognition.startListening({
				continuous: false,
				language: 'en-US',
			});
		}
	};

	// Update input field with transcript if available
	if (transcript && !listening && isListening) {
		setInputValue(transcript);
		setIsListening(false); // Stop listening once we have the transcript
	}

	// Handle send message and clear input
	const handleSendMessage = () => {
		sendMessage();
		setInputValue(''); // Clear input field after sending
		resetTranscript(); // Clear transcript
	};

	return (
		<div className='flex-grow overflow-y-auto p-4 bg-muted relative'>
			{/* Messages Container */}
			<div className='pb-20'>
				{messages.map((message: Message, index: number) => (
					<div
						key={index}
						className={`mb-2 flex items-start gap-2 rounded-lg p-2 text-sm break-words transition-all ${
							message.sender === 'user'
								? 'bg-blue-100 self-end text-right flex-row-reverse'
								: 'bg-gray-200 self-start text-left'
						}`}>
						<Avatar className='h-6 w-6'>
							<AvatarImage
								src={message.sender === 'user' ? '/user-avatar.png' : '/bot-avatar.png'}
								alt={message.sender}
							/>
							<AvatarFallback>{message.sender === 'user' ? 'U' : 'AI'}</AvatarFallback>
						</Avatar>
						<div className='flex items-center gap-1'>
							<span>{message.text}</span>
							{/* Play button for AI responses */}
							{message.sender === 'bot' && (
								<button
									onClick={() => playAudio(message.text)}
									className='text-gray-500 hover:text-gray-800 transition-all'
									disabled={isSpeaking}>
									<Volume2 className='w-4 h-4' />
								</button>
							)}
						</div>
					</div>
				))}
				{/* Typing Indicator */}
				{isTyping && (
					<div className='flex items-center gap-2 mb-2 self-start'>
						<Avatar className='h-6 w-6'>
							<AvatarImage src='/bot-avatar.png' alt='Bot' />
							<AvatarFallback>AI</AvatarFallback>
						</Avatar>
						<div className='bg-gray-200 text-gray-700 text-sm rounded-lg px-3 py-1 animate-pulse'>
							Typing...
						</div>
					</div>
				)}
				<div ref={messageEndRef} />
			</div>

			{/* Sticky Input Section */}
			<div className='absolute bottom-0 left-0 w-full bg-gray-50 shadow-md p-2 flex items-center gap-2 border-t'>
				<Button
					onClick={handleVoiceInput}
					variant='default'
					className={`rounded-full text-white transition-all ${
						isListening ? 'bg-red-500' : 'bg-[#295BFF]'
					} hover:bg-[#1f4ecc]`}>
					{isListening ? <Mic className='w-5 h-5' /> : <MicOff className='w-5 h-5' />}
				</Button>
				<Input
					placeholder='Type your message...'
					value={isListening ? 'Listening...' : inputValue}
					onChange={(e) => setInputValue(e.target.value)}
					onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
					className='flex-1 rounded-full border border-gray-300 p-2 text-sm focus:outline-none focus:ring focus:ring-primary'
				/>
				<Button
					onClick={handleSendMessage}
					variant='default'
					className='rounded-full bg-[#295BFF] text-white transition-all hover:bg-[#1f4ecc]'>
					<SendHorizonal className='h-5 w-5' />
				</Button>
			</div>
		</div>
	);
};

export default ChatInterface;
