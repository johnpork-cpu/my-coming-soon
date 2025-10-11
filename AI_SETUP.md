# AI Assistant Setup Guide

## Overview
The AI assistant "Mateo" is a modern, minimal AI interface that uses:
- Camera access for visual input
- Speech recognition for voice input
- CometAPI with GPT-4o Mini for AI processing
- Speech synthesis for voice output

## Setup Instructions

### 1. Environment Configuration
Create a `.env.local` file in the root directory with:
```
COMET_API_TOKEN=your_comet_api_token_here
```

### 2. Get CometAPI Token
1. Sign up at https://comet.com/
2. Navigate to your API settings
3. Copy your API token
4. Add it to the `.env.local` file

### 3. Features
- **Camera Controls**: Tap to start/stop, long press (2s) to turn off
- **Camera Flip**: Tap camera button when on to switch front/back
- **Flashlight**: Toggle device flashlight (if available)
- **Language Support**: English 🇬🇧, Czech 🇨🇿, French 🇫🇷
- **Theme Toggle**: Light/dark mode
- **Voice Recognition**: Real-time speech-to-text
- **AI Processing**: 1 FPS video capture + transcript analysis
- **Voice Output**: AI responses spoken aloud

### 4. Usage
1. Navigate to `/ai` on your website
2. Grant camera and microphone permissions
3. Tap the camera button to start
4. Tap the microphone button to start voice recognition
5. Speak to interact with the AI
6. AI will analyze both visual and audio input

### 5. Technical Details
- Built with Next.js 15 and React 19
- Uses Web Speech API for voice recognition/synthesis
- Uses MediaDevices API for camera access
- Integrates with CometAPI for GPT-4o Mini processing
- Mobile-optimized for iPhone users
- HTTPS required for camera/microphone access

### 6. Deployment
The AI assistant is part of your main Next.js application and will be deployed together with your portfolio site. Ensure your hosting provider supports:
- HTTPS (required for camera/microphone)
- Environment variables
- API routes

### 7. Troubleshooting
- **Camera not working**: Check HTTPS and permissions
- **Speech recognition not working**: Try Chrome/Safari on mobile
- **AI not responding**: Check CometAPI token and network connection
- **Flashlight not working**: Not all devices support torch control 