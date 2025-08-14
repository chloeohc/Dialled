import { useState } from "react";
import type { ReactNode } from "react";
import Uppy from "@uppy/core";
import { DashboardModal } from "@uppy/react";
import "@uppy/core/dist/style.min.css";
import "@uppy/dashboard/dist/style.min.css";
import AwsS3 from "@uppy/aws-s3";
import type { UploadResult } from "@uppy/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Image as ImageIcon, X } from "lucide-react";

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  onGetUploadParameters: () => Promise<{
    method: "PUT";
    url: string;
  }>;
  onComplete?: (
    result: UploadResult<Record<string, unknown>, Record<string, unknown>>
  ) => void;
  buttonClassName?: string;
  children: ReactNode;
}

/**
 * A file upload component that renders as a button and provides multiple upload options
 * including camera capture and gallery selection.
 * 
 * Features:
 * - Renders as a customizable button that opens upload options
 * - Provides camera capture functionality for instant photo taking
 * - Allows gallery/file selection for existing photos
 * - File preview and upload progress tracking
 * - Upload status display
 * 
 * The component uses Uppy under the hood to handle all file upload functionality.
 * All file management features are automatically handled by the Uppy dashboard modal.
 * 
 * @param props - Component props
 * @param props.maxNumberOfFiles - Maximum number of files allowed to be uploaded (default: 1)
 * @param props.maxFileSize - Maximum file size in bytes (default: 10MB)
 * @param props.onGetUploadParameters - Function to get upload parameters (method and URL)
 * @param props.onComplete - Callback function called when upload is complete
 * @param props.buttonClassName - Optional CSS class name for the button
 * @param props.children - Content to be rendered inside the button
 */
export function ObjectUploader({
  maxNumberOfFiles = 1,
  maxFileSize = 10485760, // 10MB default
  onGetUploadParameters,
  onComplete,
  buttonClassName,
  children,
}: ObjectUploaderProps) {
  const [showOptions, setShowOptions] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  
  const [uppy] = useState(() =>
    new Uppy({
      restrictions: {
        maxNumberOfFiles,
        maxFileSize,
        allowedFileTypes: ['image/*'],
      },
      autoProceed: false,
    })
      .use(AwsS3, {
        shouldUseMultipart: false,
        getUploadParameters: onGetUploadParameters,
      })
      .on("complete", (result) => {
        onComplete?.(result);
        setShowModal(false);
        setShowOptions(false);
      })
  );

  // Camera capture functionality
  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Try to use back camera on mobile
      });
      
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      
      // Create a modal-like overlay for camera
      const overlay = document.createElement('div');
      overlay.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50';
      
      const container = document.createElement('div');
      container.className = 'relative bg-white rounded-lg p-4 max-w-sm mx-4';
      
      video.className = 'w-full rounded';
      container.appendChild(video);
      
      const buttonContainer = document.createElement('div');
      buttonContainer.className = 'flex justify-center gap-4 mt-4';
      
      const captureBtn = document.createElement('button');
      captureBtn.textContent = 'Capture';
      captureBtn.className = 'px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600';
      
      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = 'Cancel';
      cancelBtn.className = 'px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600';
      
      buttonContainer.appendChild(captureBtn);
      buttonContainer.appendChild(cancelBtn);
      container.appendChild(buttonContainer);
      overlay.appendChild(container);
      document.body.appendChild(overlay);
      
      const cleanup = () => {
        stream.getTracks().forEach(track => track.stop());
        document.body.removeChild(overlay);
      };
      
      captureBtn.onclick = () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
            uppy.addFile({
              name: file.name,
              type: file.type,
              data: file,
            });
            setShowModal(true);
          }
          cleanup();
          setShowOptions(false);
        }, 'image/jpeg', 0.8);
      };
      
      cancelBtn.onclick = cleanup;
      
    } catch (error) {
      console.error('Camera access failed:', error);
      alert('Camera access failed. Please use the gallery option instead.');
      setShowOptions(false);
    }
  };

  const handleGallerySelect = () => {
    setShowModal(true);
    setShowOptions(false);
  };

  return (
    <div className="relative">
      <Button 
        onClick={() => setShowOptions(!showOptions)} 
        className={buttonClassName}
        data-testid="button-upload-photo"
      >
        {children}
      </Button>

      {showOptions && (
        <div className="absolute top-full mt-2 left-0 right-0 z-50">
          <Card className="p-4 shadow-lg">
            <div className="space-y-3">
              <Button
                onClick={handleCameraCapture}
                variant="outline"
                className="w-full flex items-center gap-2"
                data-testid="button-camera-capture"
              >
                <Camera className="w-4 h-4" />
                Take Photo
              </Button>
              <Button
                onClick={handleGallerySelect}
                variant="outline"
                className="w-full flex items-center gap-2"
                data-testid="button-gallery-select"
              >
                <ImageIcon className="w-4 h-4" />
                Choose from Gallery
              </Button>
              <Button
                onClick={() => setShowOptions(false)}
                variant="ghost"
                size="sm"
                className="w-full flex items-center gap-2"
                data-testid="button-cancel-upload"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      <DashboardModal
        uppy={uppy}
        open={showModal}
        onRequestClose={() => {
          setShowModal(false);
          setShowOptions(false);
        }}
        proudlyDisplayPoweredByUppy={false}
      />
    </div>
  );
}