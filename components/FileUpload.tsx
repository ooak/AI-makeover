
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './IconComponents';

interface FileUploadProps {
  onImageReady: (imageDataUrl: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onImageReady }) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file) return;

    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setError('Please upload a valid image or video file.');
      return;
    }
    
    setError(null);
    const reader = new FileReader();

    if (file.type.startsWith('image/')) {
        reader.onload = (e) => onImageReady(e.target?.result as string);
        reader.readAsDataURL(file);
    } else if (file.type.startsWith('video/')) {
        // For video, we'll capture the first frame
        const video = document.createElement('video');
        video.src = URL.createObjectURL(file);
        video.onloadeddata = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                onImageReady(canvas.toDataURL('image/jpeg'));
            } else {
                setError('Could not process video frame.');
            }
            URL.revokeObjectURL(video.src);
        };
        video.onerror = () => {
            setError('Failed to load video file.');
        }
    }
  }, [onImageReady]);

  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
        <label
            htmlFor="file-upload"
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors
            ${isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-gray-700' : 'border-gray-300 dark:border-gray-600 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700'}`}
        >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadIcon className="w-10 h-10 mb-3 text-gray-400"/>
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Image or Video File</p>
            </div>
            <input id="file-upload" type="file" className="hidden" accept="image/*,video/*" onChange={onFileChange}/>
        </label>
        {error && <p className="mt-2 text-sm text-red-600 dark:text-red-500 text-center">{error}</p>}
    </div>
  );
};
