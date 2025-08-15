import React, { useState, useRef } from 'react';
import { Upload, X, Loader } from 'lucide-react';
import { uploadFile } from '../lib/storage';

interface FileUploadProps {
  bucket: 'posts' | 'profiles' | 'tracks';
  onUpload: (url: string) => void;
  onError?: (error: Error) => void;
  accept?: string;
  maxSize?: number;
  className?: string;
}

export function FileUpload({
  bucket,
  onUpload,
  onError,
  accept,
  maxSize = 100 * 1024 * 1024, // 100MB default
  className = ''
}: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    // Validate file size
    if (selectedFile.size > maxSize) {
      setError(`File size exceeds maximum allowed size of ${Math.round(maxSize / 1024 / 1024)}MB`);
      return;
    }

    // Create preview for images and videos
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
    } else if (selectedFile.type.startsWith('video/')) {
      setPreview(URL.createObjectURL(selectedFile));
    }

    setFile(selectedFile);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setError(null);

      const url = await uploadFile({
        bucket,
        file,
        onProgress: setProgress
      });

      onUpload(url);
      
      // Clean up
      setFile(null);
      setPreview(null);
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Upload failed');
      setError(error.message);
      onError?.(error);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* File Input */}
      <div className="relative">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          accept={accept}
          className="hidden"
          disabled={uploading}
        />

        {!file && (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full h-32 border-2 border-dashed border-gray-700 rounded-lg flex flex-col items-center justify-center hover:border-primary-blue transition-colors"
          >
            <Upload size={24} className="text-gray-400 mb-2" />
            <span className="text-gray-400">Click to upload file</span>
            {accept && (
              <span className="text-gray-500 text-sm mt-1">
                Allowed types: {accept}
              </span>
            )}
          </button>
        )}

        {/* Preview */}
        {file && preview && (
          <div className="relative">
            {file.type.startsWith('image/') ? (
              <img
                src={preview}
                alt="Upload preview"
                className="w-full h-32 object-cover rounded-lg"
              />
            ) : file.type.startsWith('video/') ? (
              <video
                src={preview}
                className="w-full h-32 object-cover rounded-lg"
                controls
              />
            ) : (
              <div className="w-full h-32 bg-gray-800 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">{file.name}</span>
              </div>
            )}

            {/* Remove Button */}
            <button
              onClick={handleRemove}
              disabled={uploading}
              className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black/75"
            >
              <X size={16} className="text-white" />
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      {/* Upload Button */}
      {file && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="w-full bg-primary-blue text-black font-medium py-2 rounded-lg hover:bg-primary-blue/90 disabled:opacity-50 flex items-center justify-center"
        >
          {uploading ? (
            <>
              <Loader className="animate-spin mr-2" size={18} />
              Uploading... {progress}%
            </>
          ) : (
            'Upload File'
          )}
        </button>
      )}
    </div>
  );
}