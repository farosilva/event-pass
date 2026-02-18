import React, { useRef, useEffect } from 'react';
import { QrReader } from 'react-qr-reader';
import { useTicketScanner } from '../hooks/useTicketScanner';

interface QRScannerProps {
    onClose: () => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onClose }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const {
        scanResult,
        manualCode,
        setManualCode,
        scannedEventTitle,
        handleScan,
        handleManualSubmit,
        handleClose,
        streamRef
    } = useTicketScanner(onClose);

    // Effect to capture the video stream from the DOM for cleanup purposes
    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        const findVideoStream = () => {
            if (!containerRef.current) return;
            const video = containerRef.current.querySelector('video');
            if (video && video.srcObject) {
                streamRef.current = video.srcObject as MediaStream;
                clearInterval(intervalId);
            }
        };

        intervalId = setInterval(findVideoStream, 100);
        return () => clearInterval(intervalId);
    }, [streamRef]);

    const bgColor = {
        idle: 'bg-black',
        success: 'bg-emerald-600',
        error: 'bg-rose-600',
        loading: 'bg-yellow-600',
    }[scanResult.status] || 'bg-black';

    return (
        <div ref={containerRef} className={`fixed inset-0 z-50 flex flex-col items-center justify-center ${bgColor} transition-colors duration-500`}>
            <button onClick={handleClose} className="absolute top-4 right-4 text-white bg-black/50 p-2 rounded-full z-10">
                ✕ Fechar
            </button>

            <div className="w-full max-w-sm aspect-square relative mb-6">
                <div style={{ visibility: scanResult.status === 'idle' ? 'visible' : 'hidden' }} className="border-4 border-white/30 rounded-lg overflow-hidden relative h-full">
                    <QrReader
                        onResult={handleScan}
                        constraints={{ facingMode: 'environment' }}
                        className="w-full h-full"
                        containerStyle={{ width: '100%', height: '100%', paddingTop: 0 }}
                        videoStyle={{ objectFit: 'cover' }}
                    />
                    <div className="absolute inset-0 border-2 border-primary animate-pulse opacity-50 pointer-events-none"></div>
                </div>

                {scanResult.status === 'loading' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                        {scannedEventTitle && (
                            <div className="text-center px-4 animate-pulse">
                                <p className="text-sm opacity-80">Validando ingresso para:</p>
                                <p className="text-xl font-bold">{scannedEventTitle}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="text-white text-center px-4 mb-6 min-h-[100px]">
                {scanResult.status === 'idle' && (
                    <p className="text-xl animate-bounce">Aponte a câmera para o QR Code</p>
                )}
                {scanResult.status === 'success' && (
                    <div className="space-y-2">
                        <h2 className="text-4xl font-bold mb-2">✅ APROVADO</h2>
                        <p className="text-xl">Usuário: {scanResult.data?.user?.name}</p>
                        <p className="text-xl">Email: {scanResult.data?.user?.email}</p>
                        <p>Evento: {scanResult.data?.event?.name}</p>
                    </div>
                )}
                {scanResult.status === 'error' && (
                    <div>
                        <h2 className="text-4xl font-bold mb-2">❌ NEGADO</h2>
                        <p className="text-xl">{scanResult.message}</p>
                    </div>
                )}
            </div>

            {(scanResult.status === 'idle' || scanResult.status === 'error') && (
                <form onSubmit={handleManualSubmit} className="w-full max-w-sm px-8 flex gap-2 z-20">
                    <input
                        type="text"
                        placeholder="Ou digite o código do ingresso..."
                        className="flex-1 bg-white/10 border border-white/30 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-white"
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!manualCode}
                        className="bg-white text-black font-bold px-6 py-3 rounded-lg disabled:opacity-50 hover:bg-gray-200 transition-colors"
                    >
                        Verificar
                    </button>
                </form>
            )}
        </div>
    );
};

