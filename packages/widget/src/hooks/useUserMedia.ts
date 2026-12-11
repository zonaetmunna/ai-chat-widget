import { useEffect, useRef, useState } from 'react';

// Opens the microphone (and camera if asked), mirrors it into a media element, and stops every track on unmount.
export function useUserMedia<T extends HTMLMediaElement>(constraints: MediaStreamConstraints, errorMessage: string) {
	const mediaRef = useRef<T | null>(null);
	const streamRef = useRef<MediaStream | null>(null);
	const [isMuted, setIsMuted] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { audio, video } = constraints;

	useEffect(() => {
		let cancelled = false;

		navigator.mediaDevices
			.getUserMedia({ audio, video })
			.then((stream) => {
				if (cancelled) {
					stream.getTracks().forEach((track) => track.stop());
					return;
				}
				streamRef.current = stream;
				if (mediaRef.current) mediaRef.current.srcObject = stream;
			})
			.catch((err: unknown) => {
				console.error('Error accessing media devices.', err);
				if (!cancelled) setError(errorMessage);
			});

		return () => {
			cancelled = true;
			streamRef.current?.getTracks().forEach((track) => track.stop());
			streamRef.current = null;
		};
	}, [audio, video, errorMessage]);

	const toggleMute = () => {
		const stream = streamRef.current;
		if (!stream) return;
		const nextMuted = !isMuted;
		stream.getAudioTracks().forEach((track) => (track.enabled = !nextMuted));
		setIsMuted(nextMuted);
	};

	const stop = () => {
		streamRef.current?.getTracks().forEach((track) => track.stop());
		streamRef.current = null;
	};

	return { mediaRef, isMuted, error, toggleMute, stop };
}
