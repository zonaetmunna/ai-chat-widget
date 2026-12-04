/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

const VoiceInterface = ({ title, onClose }: { title: string; onClose: () => void }) => {
	const [userStream, setUserStream] = useState<MediaStream | null>(null);
	const [isMuted, setIsMuted] = useState(false);
	const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const userAudioRef = useRef<HTMLAudioElement | null>(null);
	const botAudioRef = useRef<HTMLAudioElement | null>(null);

	// Capture user audio stream
	useEffect(() => {
		const getMedia = async () => {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({
					audio: true,
				});
				setUserStream(stream);
				if (userAudioRef.current) {
					userAudioRef.current.srcObject = stream;
				}
			} catch (err: any) {
				console.error('Error accessing media devices.', err);
				setError('Unable to access microphone.');
			}
		};

		getMedia();

		// Cleanup: Stop media tracks on unmount
		return () => {
			if (userStream) {
				userStream.getTracks().forEach((track) => track.stop());
			}
		};
	}, []);

	// Mute/Unmute Microphone
	const toggleMute = () => {
		if (userStream) {
			userStream.getAudioTracks().forEach((track) => (track.enabled = !isMuted));
			setIsMuted(!isMuted);
		}
	};

	// Mute/Unmute Speaker
	const toggleSpeakerMute = () => {
		setIsSpeakerMuted(!isSpeakerMuted);
		if (botAudioRef.current) {
			botAudioRef.current.muted = !isSpeakerMuted;
		}
	};

	// Handle Call End: Stop all media streams
	const handleEndCall = () => {
		if (userStream) {
			userStream.getTracks().forEach((track) => track.stop());
		}
		onClose(); // Close the voice chat interface
	};

	return (
		<div className='flex-grow flex flex-col items-center justify-center text-center p-4 bg-gray-50 relative'>
			{error ? (
				<div className='text-red-600'>
					<p className='font-bold'>Error:</p>
					<p>{error}</p>
				</div>
			) : (
				<div className='relative w-full max-w-md rounded-lg shadow-lg p-4 bg-white'>
					<h3 className='text-lg font-semibold mb-4 text-gray-800'>Voice call with {title}</h3>

					{/* Bot Audio Placeholder */}
					<audio ref={botAudioRef} autoPlay loop muted={isSpeakerMuted}>
						<source src='/bot-voice-placeholder.mp3' type='audio/mp3' />
					</audio>

					{/* User Audio */}
					<audio ref={userAudioRef} autoPlay playsInline muted />

					{/* Controls */}
					<div className='flex justify-center gap-4 mt-4'>
						<Button
							variant='default'
							className='rounded-full bg-red-500 text-white hover:bg-red-600 shadow-md transition-all'
							onClick={handleEndCall}>
							<PhoneOff className='w-5 h-5' />
						</Button>
						<Button
							variant='default'
							className='rounded-full bg-gray-800 text-white hover:bg-gray-700 shadow-md transition-all'
							onClick={toggleMute}>
							{isMuted ? <MicOff className='w-5 h-5' /> : <Mic className='w-5 h-5' />}
						</Button>
						<Button
							variant='default'
							className='rounded-full bg-gray-800 text-white hover:bg-gray-700 shadow-md transition-all'
							onClick={toggleSpeakerMute}>
							{isSpeakerMuted ? <VolumeX className='w-5 h-5' /> : <Volume2 className='w-5 h-5' />}
						</Button>
					</div>
				</div>
			)}
		</div>
	);
};

export default VoiceInterface;
