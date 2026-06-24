import React, { useRef, useCallback, useState } from 'react';
import Webcam from 'react-webcam';

const videoConstraints = {
  width: 640,
  height: 480,
  facingMode: 'user',
};

function WebcamCapture({ onCapture, buttonLabel = 'Capture', showPreview = true, autoCapture = false, intervalMs = 2000 }) {
  const webcamRef = useRef(null);
  const [capturedImage, setCapturedImage] = useState(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      if (onCapture) onCapture(imageSrc);
      return imageSrc;
    }
    return null;
  }, [onCapture]);

  React.useEffect(() => {
    if (!autoCapture) return undefined;
    const timer = setInterval(capture, intervalMs);
    return () => clearInterval(timer);
  }, [autoCapture, capture, intervalMs]);

  return (
    <div className="webcam-container">
      <div className="row g-3">
        <div className={showPreview && capturedImage ? 'col-md-6' : 'col-12'}>
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="w-100 rounded border"
          />
        </div>
        {showPreview && capturedImage && (
          <div className="col-md-6">
            <img src={capturedImage} alt="Captured" className="w-100 rounded border" />
          </div>
        )}
      </div>
      {!autoCapture && (
        <button type="button" className="btn btn-primary mt-3" onClick={capture}>
          {buttonLabel}
        </button>
      )}
    </div>
  );
}

export default WebcamCapture;
