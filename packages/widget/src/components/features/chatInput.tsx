import { useEffect, useState } from 'react';
import { Mic, MicOff, SendHorizonal } from 'lucide-react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ChatInput = ({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) => {
	const [value, setValue] = useState('');
	const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } =
		useSpeechRecognition();

	useEffect(() => {
		if (transcript && !listening) setValue(transcript);
	}, [transcript, listening]);

	const toggleListening = () => {
		if (listening) {
			SpeechRecognition.stopListening();
			return;
		}
		resetTranscript();
		SpeechRecognition.startListening({ continuous: false, language: 'en-US' });
	};

	const send = () => {
		if (disabled || !value.trim()) return;
		onSend(value);
		setValue('');
		resetTranscript();
	};

	return (
		<div className='absolute bottom-0 left-0 w-full bg-gray-50 shadow-md p-2 flex items-center gap-2 border-t'>
			{browserSupportsSpeechRecognition && (
				<Button
					onClick={toggleListening}
					variant='default'
					aria-label={listening ? 'Stop voice input' : 'Start voice input'}
					className={`rounded-full text-white transition-all ${
						listening ? 'bg-red-500' : 'bg-(--widget-accent)'
					} hover:bg-(--widget-accent)/85`}>
					{listening ? <Mic className='w-5 h-5' /> : <MicOff className='w-5 h-5' />}
				</Button>
			)}
			<Input
				placeholder='Type your message...'
				value={listening ? 'Listening...' : value}
				onChange={(e) => setValue(e.target.value)}
				onKeyDown={(e) => e.key === 'Enter' && send()}
				className='flex-1 rounded-full border border-gray-300 p-2 text-sm focus:outline-none focus:ring focus:ring-primary'
			/>
			<Button
				onClick={send}
				disabled={disabled}
				variant='default'
				aria-label='Send message'
				className='rounded-full bg-(--widget-accent) text-white transition-all hover:bg-(--widget-accent)/85'>
				<SendHorizonal className='h-5 w-5' />
			</Button>
		</div>
	);
};

export default ChatInput;
