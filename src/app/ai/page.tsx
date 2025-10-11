"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Mic, MicOff, Sun, Moon, Zap, ZapOff } from 'lucide-react';
// Simple inline Alert component
const Alert: React.FC<{
  type: 'success' | 'error';
  message: string;
  onClick?: () => void;
}> = ({ type, message, onClick }) => (
  <motion.div
    className={`border px-4 py-3 flex gap-x-2 items-center rounded-2xl text-sm cursor-pointer ${
      type === 'success' 
        ? 'bg-green-100 text-green-800 border-green-300' 
        : 'bg-red-100 text-red-800 border-red-300'
    }`}
    onClick={onClick}
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
  >
    <span className="font-bold capitalize">{type}:</span>
    <span>{message}</span>
  </motion.div>
);

// Type declarations for Web APIs
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives?: number;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

declare const SpeechRecognition: {
  new (): SpeechRecognition;
};

interface Language {
  code: string;
  name: string;
  flag: string;
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'cs', name: 'Czech', flag: '🇨🇿' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
];

export default function AIAssistant() {
  // State management
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(languages[0]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [recognitionState, setRecognitionState] = useState<'idle' | 'starting' | 'listening' | 'stopping'>('idle');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = selectedLanguage.code;
      
      // Safari-specific optimizations
      if (navigator.userAgent.includes('Safari') && !navigator.userAgent.includes('Chrome')) {
        recognitionRef.current.continuous = false; // Better for Safari
        recognitionRef.current.maxAlternatives = 1; // Reduce processing
      }

      recognitionRef.current.onresult = (event) => {
        try {
          let finalTranscript = '';
          let interimTranscript = '';
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          
          // Update visual indicator based on speech activity
          if (interimTranscript.trim()) {
            setIsListening(true);
          } else if (finalTranscript.trim()) {
            setTranscript(finalTranscript);
            processWithAI(finalTranscript);
            setIsListening(false);
          }
        } catch (error) {
          console.error('Speech recognition result error:', error);
          setIsListening(false);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setRecognitionState('idle');
        // Don't show error alert for common Safari issues
        if (event.error !== 'no-speech' && event.error !== 'audio-capture' && event.error !== 'aborted') {
          setAlert({ type: 'error', message: 'Speech recognition error. Please try again.' });
        }
        // Don't stop listening for aborted errors (they're expected)
        if (event.error !== 'aborted') {
          setIsListening(false);
        }
      };

      recognitionRef.current.onend = () => {
        try {
          setRecognitionState('idle');
          // Only restart if user wants to keep listening and not processing
          if (isListening && recognitionRef.current && !isProcessing) {
            setTimeout(() => {
              if (isListening && recognitionRef.current && !isProcessing) {
                try {
                  recognitionRef.current.start();
                  setRecognitionState('listening');
                } catch (error) {
                  console.error('Failed to restart recognition:', error);
                  setRecognitionState('idle');
                }
              }
            }, 800); // Increased delay to prevent rapid restarts
          }
        } catch (error) {
          console.error('Speech recognition end error:', error);
          setIsListening(false);
          setRecognitionState('idle');
        }
      };
    } else {
      setAlert({ type: 'error', message: 'Speech recognition not supported in this browser.' });
    }
  }, [selectedLanguage.code, isListening]);

  // Camera controls
  const startCamera = useCallback(async () => {
    try {
      const constraints = {
        video: {
          facingMode: isFrontCamera ? 'user' : 'environment',
          width: { ideal: 512 },
          height: { ideal: 512 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraOn(true);
        setAlert({ type: 'success', message: 'Camera started successfully!' });
      }
    } catch (error) {
      console.error('Camera error:', error);
      setAlert({ type: 'error', message: 'Failed to start camera. Please check permissions.' });
    }
  }, [isFrontCamera]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
    setIsFlashlightOn(false);
    setAlert({ type: 'success', message: 'Camera stopped.' });
  }, []);

  // Camera toggle function - available for future use
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const toggleCamera = useCallback(() => {
    if (isCameraOn) {
      setIsFrontCamera(!isFrontCamera);
      stopCamera();
      setTimeout(() => startCamera(), 500); // Increased delay for better switching
    } else {
      startCamera();
    }
  }, [isCameraOn, isFrontCamera, startCamera, stopCamera]);

  const toggleFlashlight = useCallback(async () => {
    if (!isCameraOn) return;

    try {
      if (streamRef.current) {
        const videoTrack = streamRef.current.getVideoTracks()[0];
        if (videoTrack && videoTrack.getCapabilities) {
          const capabilities = videoTrack.getCapabilities();
          
          // Check if torch is supported
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if ((capabilities as any).torch) {
            await videoTrack.applyConstraints({
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              advanced: [{ torch: !isFlashlightOn } as any]
            });
            setIsFlashlightOn(!isFlashlightOn);
            setAlert({ type: 'success', message: `Flashlight ${!isFlashlightOn ? 'on' : 'off'}.` });
          } else {
            // Fallback for devices without torch support
            setIsFlashlightOn(!isFlashlightOn);
            setAlert({ type: 'success', message: 'Flashlight toggled (visual only).' });
          }
        } else {
          // Fallback for older devices
          setIsFlashlightOn(!isFlashlightOn);
          setAlert({ type: 'success', message: 'Flashlight toggled (visual only).' });
        }
      }
    } catch (error) {
      console.error('Flashlight error:', error);
      // Still toggle visual state even if hardware control fails
      setIsFlashlightOn(!isFlashlightOn);
      setAlert({ type: 'success', message: 'Flashlight toggled (visual only).' });
    }
  }, [isCameraOn, isFlashlightOn]);

  // Long press handler for camera
  const handleCameraPress = useCallback(() => {
    if (isCameraOn) {
      longPressTimerRef.current = setTimeout(() => {
        stopCamera();
      }, 2000);
    } else {
      startCamera();
    }
  }, [isCameraOn, startCamera, stopCamera]);

  const handleCameraRelease = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  // AI processing
  const processWithAI = useCallback(async (userTranscript: string) => {
    if (!isCameraOn || isProcessing) return;

    setIsProcessing(true);
    setAiResponse('');

    try {
      // Capture video frame
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!videoRef.current) {
        throw new Error('Video element not available');
      }
      if (!ctx) {
        throw new Error('Canvas context not available');
      }
      
      canvas.width = 512;
      canvas.height = 512;
      
      // Ensure video is playing and has data
      if (videoRef.current.readyState < 2) {
        throw new Error('Video not ready');
      }
      
      ctx.drawImage(videoRef.current, 0, 0, 512, 512);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
        
        // Send to backend with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
        
        const response = await fetch('/api/ai-process', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image: imageData,
            transcript: userTranscript,
            prompt: "Who is this person?",
            language: selectedLanguage.code
          }),
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          if (data.error) {
            throw new Error(data.error);
          }
          setAiResponse(data.response);
          
          // Speak the response
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(data.response);
            utterance.lang = selectedLanguage.code;
            speechSynthesis.speak(utterance);
          }
        } else {
          const errorData = await response.text();
          console.error('API Error:', errorData);
          throw new Error(`API request failed: ${response.status}`);
        }
    } catch (error) {
      console.error('AI processing error:', error);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          setAlert({ type: 'error', message: 'AI request timed out. Please try again.' });
        } else {
          setAlert({ type: 'error', message: 'Failed to process with AI. Please try again.' });
        }
      } else {
        setAlert({ type: 'error', message: 'Failed to process with AI. Please try again.' });
      }
    } finally {
      setIsProcessing(false);
    }
  }, [isCameraOn, isProcessing, selectedLanguage.code]);

  // Voice recognition controls
  const toggleListening = useCallback(() => {
    try {
      if (!recognitionRef.current) {
        setAlert({ type: 'error', message: 'Speech recognition not available.' });
        return;
      }

      if (isListening) {
        setRecognitionState('stopping');
        recognitionRef.current.stop();
        setIsListening(false);
      } else {
        setRecognitionState('starting');
        // Add a small delay before starting to prevent rapid cycles
        setTimeout(() => {
          if (recognitionRef.current && !isListening) {
            try {
              recognitionRef.current.start();
              setIsListening(true);
              setRecognitionState('listening');
            } catch (error) {
              console.error('Failed to start recognition:', error);
              setRecognitionState('idle');
            }
          }
        }, 200);
      }
    } catch (error) {
      console.error('Toggle listening error:', error);
      setAlert({ type: 'error', message: 'Failed to toggle speech recognition.' });
      setIsListening(false);
      setRecognitionState('idle');
    }
  }, [isListening]);

  // Removed frame interval - processing only happens on speech recognition completion

  // Cleanup
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  return (
    <div 
      className={`min-h-screen select-none ${isDarkTheme ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}
      style={{ 
        userSelect: 'none', 
        WebkitUserSelect: 'none', 
        MozUserSelect: 'none', 
        msUserSelect: 'none',
        touchAction: 'manipulation'
      }}
    >
      {/* Alert */}
      <AnimatePresence>
        {alert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-4 right-4 z-50"
          >
            <Alert
              type={alert.type}
              message={alert.message}
              onClick={() => setAlert(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex items-center justify-between p-6 pt-12">
        {/* Camera Controls */}
        <div className="flex flex-col items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onMouseDown={handleCameraPress}
            onMouseUp={handleCameraRelease}
            onTouchStart={handleCameraPress}
            onTouchEnd={handleCameraRelease}
            className={`p-3 rounded-full transition-colors ${
              isCameraOn 
                ? 'bg-red-500 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            {isCameraOn ? <CameraOff size={24} /> : <Camera size={24} />}
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleFlashlight}
            disabled={!isCameraOn}
            className={`p-2 rounded-full transition-colors ${
              isFlashlightOn 
                ? 'bg-yellow-500 text-white' 
                : 'bg-gray-200 text-gray-600'
            } ${!isCameraOn && 'opacity-50'}`}
          >
            {isFlashlightOn ? <Zap size={20} /> : <ZapOff size={20} />}
          </motion.button>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-center select-none">Mateo</h1>

        {/* Right Controls */}
        <div className="flex flex-col items-center gap-2">
          {/* Language Select */}
          <select
            value={selectedLanguage.code}
            onChange={(e) => {
              const lang = languages.find(l => l.code === e.target.value);
              if (lang) setSelectedLanguage(lang);
            }}
            className="p-2 rounded-full bg-gray-200 text-gray-600 text-sm border-none outline-none"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.name}
              </option>
            ))}
          </select>

          {/* Theme Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            className="p-2 rounded-full bg-gray-200 text-gray-600"
          >
            {isDarkTheme ? <Sun size={20} /> : <Moon size={20} />}
          </motion.button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Video Container */}
        <div className="w-full max-w-md aspect-square rounded-2xl overflow-hidden bg-gray-100 mb-8">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>

        {/* Voice Activity Indicator */}
        {isListening && (
          <motion.div className="flex gap-1 mb-4">
            {[1, 2, 3, 4].map((bar) => (
              <motion.div
                key={bar}
                animate={{
                  height: [20, 40, 20],
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: bar * 0.1,
                }}
                className="w-1 bg-green-500 rounded-full"
              />
            ))}
          </motion.div>
        )}

        {/* AI Response */}
        {aiResponse && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md p-4 bg-blue-50 rounded-2xl mb-8"
          >
            <p className="text-sm text-blue-800">{aiResponse}</p>
          </motion.div>
        )}

        {/* Microphone Button */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            disabled={!isCameraOn || isProcessing}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
              isListening 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-300 text-gray-600'
            } ${(!isCameraOn || isProcessing) && 'opacity-50'}`}
          >
            {isListening ? <Mic size={32} /> : <MicOff size={32} />}
          </motion.button>
          
          {/* Voice Activity Indicator */}
          {isListening && (
            <motion.div 
              className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
        </div>
      </main>
    </div>
  );
} 