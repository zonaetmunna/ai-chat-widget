import { Mic, MicOff, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserMedia } from '@/hooks/useUserMedia';

const constraints = { audio: true };

const VoiceInterface = ({ title, onClose }: { title: string; onClose: () => void }) => {
	const { mediaRef, isMuted, error, toggleMute, stop } = useUserMedia<HTMLAudioElement>(
		constraints,
		'Unable to access microphone.',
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
				<div className='relative w-full max-w-md rounded-lg shadow-lg p-4 bg-white'>
					<h3 className='text-lg font-semibold mb-4 text-gray-800'>Voice call with {title}</h3>
					<audio ref={mediaRef} autoPlay playsInline muted />

					<div className='flex justify-center gap-4 mt-4'>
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

export default VoiceInterface;
