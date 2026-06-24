import React from 'react';

function LoadingSpinner({ fullPage = false, message = 'Loading...' }) {
  if (fullPage) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-3 text-muted">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-4">
      <div className="spinner-border spinner-border-sm text-primary" role="status" />
      <span className="ms-2">{message}</span>
    </div>
  );
}

export default LoadingSpinner;
