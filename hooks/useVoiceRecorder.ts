
import { Audio } from 'expo-av';
import { useEffect, useRef, useState } from 'react';

export interface VoiceRecorderState {
    isRecording: boolean;
    isPaused: boolean;
    duration: number; // in milliseconds
    metering: number; // current audio level -160 to 0
    permissionGranted: boolean;
    recordingUri: string | null;
}

export const useVoiceRecorder = () => {
    const [state, setState] = useState<VoiceRecorderState>({
        isRecording: false,
        isPaused: false,
        duration: 0,
        metering: -160,
        permissionGranted: false,
        recordingUri: null,
    });

    const recording = useRef<Audio.Recording | null>(null);
    const interval = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        checkPermissions();
        return () => {
            cleanup();
        };
    }, []);

    const checkPermissions = async () => {
        const { status } = await Audio.requestPermissionsAsync();
        setState(prev => ({ ...prev, permissionGranted: status === 'granted' }));
    };

    const cleanup = async () => {
        if (recording.current) {
            try {
                await recording.current.stopAndUnloadAsync();
            } catch (e) {
                // ignore
            }
        }
        if (interval.current) {
            clearInterval(interval.current);
        }
    };

    const startRecording = async () => {
        try {
            if (!state.permissionGranted) {
                await checkPermissions();
                if (!state.permissionGranted) return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording: newRecording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );

            recording.current = newRecording;

            setState(prev => ({
                ...prev,
                isRecording: true,
                isPaused: false,
                duration: 0,
                recordingUri: null
            }));

            // Start timer and metering
            interval.current = setInterval(async () => {
                if (recording.current) {
                    const status = await recording.current.getStatusAsync();
                    if (status.isRecording) {
                        setState(prev => ({
                            ...prev,
                            duration: status.durationMillis,
                            metering: status.metering ?? -160,
                        }));
                    }
                }
            }, 100);

        } catch (err) {
            console.error('Failed to start recording', err);
        }
    };

    const pauseRecording = async () => {
        try {
            if (!recording.current) return;
            await recording.current.pauseAsync();
            setState(prev => ({ ...prev, isPaused: true }));
        } catch (err) {
            console.error('Failed to pause recording', err);
        }
    };

    const resumeRecording = async () => {
        try {
            if (!recording.current) return;
            await recording.current.startAsync();
            setState(prev => ({ ...prev, isPaused: false }));
        } catch (err) {
            console.error('Failed to resume recording', err);
        }
    };

    const stopRecording = async (): Promise<string | null> => {
        try {
            if (!recording.current) return null;

            setState(prev => ({ ...prev, isRecording: false, isPaused: false }));

            await recording.current.stopAndUnloadAsync();
            const uri = recording.current.getURI();

            if (interval.current) {
                clearInterval(interval.current);
                interval.current = null;
            }

            setState(prev => ({ ...prev, recordingUri: uri }));
            recording.current = null;

            return uri ?? null;
        } catch (error) {
            console.error('Failed to stop recording', error);
            return null;
        }
    };

    return {
        ...state,
        startRecording,
        pauseRecording,
        resumeRecording,
        stopRecording,
    };
};
