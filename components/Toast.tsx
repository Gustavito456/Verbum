
import React, { useState, useEffect } from 'react';

interface ToastProps {
  message: string;
  duration?: number;
  onHide: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, duration = 3000, onHide }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onHide();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration, onHide]);

  return (
    <div
      className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-md shadow-lg
                  bg-white text-black font-semibold
                  transition-all duration-300 ease-in-out
                  ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}
    >
      {message}
    </div>
  );
};

export default Toast;
