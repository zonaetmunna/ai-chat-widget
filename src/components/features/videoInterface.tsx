/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

const VideoInterface = ({ onClose }: { onClose: () => void }) => {
	const [userStream, setUserStream] = useState<MediaStream | null>(null);
	const [isMuted, setIsMuted] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const userVideoRef = useRef<HTMLVideoElement | null>(null);
	const botVideoRef = useRef<HTMLVideoElement | null>(null);

	// Capture user video and audio stream
	useEffect(() => {
		const getMedia = async () => {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({
					video: true,
					audio: true,
				});
				setUserStream(stream);
				if (userVideoRef.current) {
					userVideoRef.current.srcObject = stream;
				}
			} catch (err: any) {
				setError('Unable to access camera or microphone.');
				console.error('Error accessing media devices.', err);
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

	// Mute/Unmute Audio
	const toggleMute = () => {
		if (userStream) {
			userStream.getAudioTracks().forEach((track) => (track.enabled = !isMuted));
			setIsMuted(!isMuted);
		}
	};

	// Handle Call End: Stop all media streams
	const handleEndCall = () => {
		if (userStream) {
			userStream.getTracks().forEach((track) => track.stop());
		}
		onClose(); // Close the video chat interface
	};

	return (
		<div className='flex-grow flex flex-col items-center justify-center text-center p-4 bg-gray-50 relative'>
			{error ? (
				<div className='text-red-600'>
					<p className='font-bold'>Error:</p>
					<p>{error}</p>
				</div>
			) : (
				<div className='relative w-full max-w-md rounded-lg shadow-lg'>
					{/* Bot Video Placeholder */}
					<video
						ref={botVideoRef}
						autoPlay
						loop
						muted
						className='w-full h-40 rounded-t-lg object-cover mb-2 border shadow-md'>
						<source src='/bot-placeholder.mp4' type='video/mp4' />
					</video>

					{/* User Video */}
					<video
						ref={userVideoRef}
						autoPlay
						playsInline
						muted
						className='w-full h-40 rounded-b-lg shadow-lg border'
					/>

					{/* Controls */}
					<div className='absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3'>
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
					</div>
				</div>
			)}
		</div>
	);
};

export default VideoInterface;
