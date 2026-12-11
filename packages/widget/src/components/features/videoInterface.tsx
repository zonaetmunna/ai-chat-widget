import { Mic, MicOff, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserMedia } from '@/hooks/useUserMedia';

const constraints = { audio: true, video: true };

const VideoInterface = ({ onClose }: { onClose: () => void }) => {
	const { mediaRef, isMuted, error, toggleMute, stop } = useUserMedia<HTMLVideoElement>(
		constraints,
		'Unable to access camera or microphone.',
	);

	const endCall = () => {
		stop();
		onClose();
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
					<div className='flex w-full h-40 items-center justify-center rounded-t-lg mb-2 border bg-gray-200 text-sm text-gray-600'>
						Assistant video is not available yet
					</div>
					<video ref={mediaRef} autoPlay playsInline muted className='w-full h-40 rounded-b-lg shadow-lg border' />

					<div className='absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3'>
						<Button
							variant='default'
							aria-label='End call'
							className='rounded-full bg-red-500 text-white hover:bg-red-600 shadow-md transition-all'
							onClick={endCall}>
							<PhoneOff className='w-5 h-5' />
						</Button>
						<Button
							variant='default'
							aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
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
