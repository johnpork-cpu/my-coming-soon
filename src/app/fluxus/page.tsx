'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import ShaderBackground from '@/components/ui/shader-background';
import { SparklesText } from './components/ui/sparkles-text';

export default function FluxusAuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  const handleSwitchToRegister = () => {
    setIsLogin(false);
  };

  const handleSwitchToLogin = () => {
    setIsLogin(true);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <ShaderBackground />
      <div className="w-full max-w-md relative z-10">
        {/* Logo and Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <Image
              src="/files/fluxuslogos/fluxuswhitelogo.png"
              alt="Fluxus"
              width={80}
              height={80}
              className="w-20 h-20"
              priority
            />
          </div>
          <SparklesText 
            text="Fluxus" 
            className="text-4xl text-white mb-2"
            colors={{ first: "#9E7AFF", second: "#FE8BBB" }}
          />
          <p className="text-slate-300">Your Personal Wellness Tracker</p>
        </motion.div>

        {/* Auth Forms */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
        >
          {/* Toggle Buttons */}
          <div className="flex mb-6 bg-slate-800/50 rounded-lg p-1">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                isLogin
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                !isLogin
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          {isLogin ? (
            <LoginForm 
              onSwitchToRegister={handleSwitchToRegister}
            />
          ) : (
            <RegisterForm 
              onSwitchToLogin={handleSwitchToLogin}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}