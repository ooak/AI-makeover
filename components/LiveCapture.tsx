
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CameraIcon } from './IconComponents';

interface LiveCaptureProps {
  onImageReady: (imageDataUrl: string) => void;
}

export const LiveCapture: React.FC<LiveCaptureProps> = ({ onImageReady }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    const enableStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Could not access camera. Please ensure permissions are granted.");
      }
    };

    enableStream();

    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const captureFrame = useCallback(() => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onImageReady(dataUrl);
      }
    }
  }, [onImageReady]);
  
  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <div className="w-full bg-black rounded-lg shadow-lg overflow-hidden relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-auto"
        />
      </div>
      {error ? (
        <p className="text-red-500 mt-4 text-center">{error}</p>
      ) : (
        <button
          onClick={captureFrame}
          className="mt-6 flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-105"
        >
          <CameraIcon className="w-6 h-6"/>
          <span>Capture Frame</span>
        </button>
      )}
    </div>
  );
};
