import { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';
import { jwtDecode } from "jwt-decode";
import { AxiosError } from 'axios';

export type ScanStatus = 'idle' | 'success' | 'error' | 'loading';

export interface ScanResult {
    status: ScanStatus;
    message?: string;
    data?: any;
}

export const useTicketScanner = (onClose: () => void) => {
    const [scanResult, setScanResult] = useState<ScanResult>({ status: 'idle' });
    const [manualCode, setManualCode] = useState('');
    const [scannedEventTitle, setScannedEventTitle] = useState<string | null>(null);
    const isProcessing = useRef(false);
    const streamRef = useRef<MediaStream | null>(null);

    const cleanupCamera = () => {
        let stoppedCount = 0;

        // 1. Stop captured stream
        if (streamRef.current) {
            const tracks = streamRef.current.getTracks();
            tracks.forEach(track => {
                track.stop();
                track.enabled = false;
                stoppedCount++;
            });
            streamRef.current = null;
        }

        // 2. Aggressive fallback: Check all video elements
        document.querySelectorAll('video').forEach((video) => {
            if (video.srcObject) {
                const stream = video.srcObject as MediaStream;
                const tracks = stream.getTracks();
                tracks.forEach(track => {
                    track.stop();
                    track.enabled = false;
                    stoppedCount++;
                });
            }
        });

        console.log(`useTicketScanner: Cleanup finished. Total tracks stopped: ${stoppedCount}`);
    };

    const handleScan = async (result: any, error: any) => {
        const goAhead = (!!result && !error);
        if (isProcessing.current || !goAhead) return;

        setScanResult({ status: 'loading' });
        isProcessing.current = true;
        setScannedEventTitle(null);

        const token = result?.text as string || result as string;

        // Preview decode
        try {
            const decoded: any = jwtDecode(token);
            if (decoded?.eventTitle) {
                setScannedEventTitle(decoded.eventTitle);
            }
        } catch (e) {
            console.log("Could not decode QR token for preview", e);
        }

        try {
            const { data } = await api.post('/tickets/validate', { token });
            setScanResult({
                status: 'success',
                message: 'Ingresso Válido',
                data: data.ticket
            });
        } catch (err) {
            const error = err as AxiosError<{ message: string }>;
            setScanResult({
                status: 'error',
                message: error.response?.data?.message || 'Ingresso Inválido'
            });
        } finally {
            setTimeout(() => {
                setScanResult({ status: 'idle' });
                setScannedEventTitle(null);
                isProcessing.current = false;
            }, 2000);
        }
    };

    const handleManualSubmit = (e: any) => {
        e.preventDefault();
        if (!manualCode.trim() || isProcessing.current) return;
        handleScan(manualCode, null);
    };

    const handleClose = () => {
        cleanupCamera();
        onClose();
    };

    return {
        scanResult,
        manualCode,
        setManualCode,
        scannedEventTitle,
        handleScan,
        handleManualSubmit,
        handleClose,
        streamRef
    };
};
