import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Check, AlertCircle, RotateCcw, Upload } from 'lucide-react';
import { Modal } from './Modal.jsx';

export function CameraCaptureModal({ open, onClose, onCapture, onFallbackFile }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [facingMode, setFacingMode] = useState('environment');
  const [capturedUrl, setCapturedUrl] = useState(null);
  const [capturedFile, setCapturedFile] = useState(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (preferredFacing = facingMode) => {
      stopStream();
      setError('');
      setStarting(true);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStarting(false);
        setError(
          'Live camera is not supported in this browser context. You can still use your device camera/gallery picker below.'
        );
        return;
      }

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: preferredFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
          });
        } catch {
          // Fallback to default camera (common on desktop laptops without facingMode)
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setError(
            'Camera permission was denied. Please allow camera access in your browser address bar and try again.'
          );
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
          setError('No camera device was detected. Please upload an image from your device instead.');
        } else {
          setError(err?.message || 'Unable to start camera preview.');
        }
      } finally {
        setStarting(false);
      }
    },
    [facingMode, stopStream]
  );

  useEffect(() => {
    if (open) {
      setCapturedUrl(null);
      setCapturedFile(null);
      startCamera(facingMode);
    } else {
      stopStream();
      setCapturedUrl(null);
      setCapturedFile(null);
      setError('');
    }
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const maxDim = 1600;
    let width = video.videoWidth;
    let height = video.videoHeight;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);

    const previewUrl = canvas.toDataURL('image/jpeg', 0.88);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera-photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setCapturedUrl(previewUrl);
        setCapturedFile(file);
        stopStream();
      },
      'image/jpeg',
      0.88
    );
  };

  const handleRetake = () => {
    setCapturedUrl(null);
    setCapturedFile(null);
    startCamera(facingMode);
  };

  const handleFlip = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  const handleUsePhoto = () => {
    if (!capturedFile || !capturedUrl) return;
    onCapture(capturedFile, capturedUrl);
    stopStream();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        stopStream();
        onClose();
      }}
      title="Capture Photo with Camera"
      subtitle="Take a clear photo to attach as supporting evidence (auto-included in the anonymous PDF)."
      maxWidth="max-w-2xl"
      footer={
        capturedUrl ? (
          <>
            <button type="button" onClick={handleRetake} className="btn-secondary">
              <RotateCcw className="h-5 w-5" />
              Retake
            </button>
            <button type="button" onClick={handleUsePhoto} className="btn-primary">
              <Check className="h-5 w-5" />
              Use Photo
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                stopStream();
                onClose();
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            {!error && (
              <>
                <button type="button" onClick={handleFlip} className="btn-secondary" title="Switch Camera">
                  <RefreshCw className="h-5 w-5" />
                  Flip Camera
                </button>
                <button
                  type="button"
                  disabled={starting}
                  onClick={handleCapture}
                  className="btn-primary"
                >
                  <Camera className="h-5 w-5" />
                  Capture Photo
                </button>
              </>
            )}
          </>
        )
      }
    >
      <div className="space-y-4">
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-4">
            <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
            <p className="text-[16px] font-medium text-rose-800 max-w-md mx-auto leading-relaxed">
              {error}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="btn-secondary py-2.5 text-[16px]"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
              {onFallbackFile && (
                <button
                  type="button"
                  onClick={() => {
                    stopStream();
                    onClose();
                    onFallbackFile();
                  }}
                  className="btn-primary py-2.5 text-[16px]"
                >
                  <Upload className="h-4 w-4" />
                  Choose Photo / Native Camera
                </button>
              )}
            </div>
          </div>
        ) : capturedUrl ? (
          <div className="overflow-hidden rounded-2xl border border-[#C7D2FE] bg-slate-900">
            <img
              src={capturedUrl}
              alt="Captured preview"
              className="max-h-[420px] w-full object-contain mx-auto"
            />
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-2xl border border-[#C7D2FE] bg-slate-950 aspect-video flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            {starting && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/75 text-white">
                <span className="h-8 w-8 rounded-full border-4 border-white/30 border-t-white animate-spin" />
                <p className="text-[16px] font-medium">Opening camera...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
