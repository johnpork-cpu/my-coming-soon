'use client';

import React from 'react';
import { Footprints, Smile, CheckCircle, Target, Calendar, Flame } from 'lucide-react';
import Image from 'next/image';

export default function DashboardPage() {
  const carouselStats = [
    { 
      icon: Footprints, 
      title: "Today's Steps", 
      value: "0", 
      subtitle: "steps taken",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10"
    },
    { 
      icon: Smile, 
      title: "Today's Mood", 
      value: "Not set", 
      subtitle: "feeling today",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10"
    },
    { 
      icon: CheckCircle, 
      title: "Active Habits", 
      value: "0/0", 
      subtitle: "habits completed",
      color: "text-green-500",
      bgColor: "bg-green-500/10"
    },
    { 
      icon: Target, 
      title: "Tasks", 
      value: "0/0", 
      subtitle: "completed today",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    }
  ];

  const weekDays = ['W', 'T', 'F', 'S', 'S', 'M', 'T'];
  const dayNumbers = [27, 28, 29, 30, 31, 1, 2];
  const streakDays = [true, true, false, true, true, true, true];
  const currentStreak = 5;
  const nextTask = "No pending tasks";

  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10">
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `
                linear-gradient(rgba(var(--primary), 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(var(--primary), 0.1) 1px, transparent 1px)
              `,
              backgroundSize: '20px 20px'
            }}
          />
        </div>
      </div>
      
      <div className="relative z-10 min-h-screen bg-gray-50">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Image 
                src="/files/fluxuslogos/fluxuswhitelogo.png" 
                alt="Fluxus" 
                width={20} 
                height={20}
                className="w-5 h-5"
              />
            </div>
            <span className="text-lg font-semibold">Fluxus</span>
          </div>
          <div className="flex items-center gap-1">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-lg font-bold">{currentStreak}</span>
          </div>
        </div>

        {/* Week Calendar - Mobile only */}
        <div className="md:hidden px-4 py-2 bg-white">
          <div className="flex justify-between items-center">
            {weekDays.map((day, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                  index === 4 ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600'
                }`}>
                  {day}
                </div>
                <span className="text-xs text-gray-500 mt-1">{dayNumbers[index]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Calendar Section - Mobile only */}
        <div className="md:hidden px-4 py-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex-1">
                <div className="text-5xl font-bold text-gray-900 mb-2">Today</div>
                <div className="text-gray-500">Schedule overview</div>
              </div>
              <div className="w-20 h-20 rounded-full border-4 border-gray-100 flex items-center justify-center relative">
                <Calendar className="w-8 h-8 text-gray-400" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full"></div>
              </div>
            </div>
            
            {/* Next Task */}
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="text-sm text-gray-500 mb-1">Next up at 3:00 PM</div>
              <div className="text-lg font-semibold text-gray-900">{nextTask}</div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="px-4">
          {/* Mobile Stats - Side by side */}
          <div className="md:hidden flex gap-3 overflow-x-auto pb-2">
            {carouselStats.map((stat, index) => (
              <div key={index} className="min-w-[120px] flex-shrink-0">
                <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
                  <div className="text-xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-xs text-gray-500 mb-2">{stat.subtitle}</div>
                  <div className={`w-10 h-10 rounded-full ${stat.bgColor} flex items-center justify-center mx-auto`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Stats - Grid */}
          <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6">
            {carouselStats.map((stat, index) => (
              <div key={index} className="bg-white rounded-3xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 ${stat.bgColor} rounded-lg`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{stat.title}</h3>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Streak Section - Mobile only */}
        <div className="md:hidden px-4 py-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Streak</h3>
            <div className="flex justify-between items-center">
              {weekDays.map((day, index) => (
                <div key={index} className="flex flex-col items-center gap-2">
                  <div className="text-xs text-gray-500">{day}</div>
                  <div className="text-xs text-gray-400">{dayNumbers[index]}</div>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    streakDays[index] 
                      ? 'bg-orange-100' 
                      : 'bg-gray-100'
                  }`}>
                    {streakDays[index] ? (
                      <Flame className="w-5 h-5 text-orange-500" />
                    ) : (
                      <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recently uploaded section - Mobile only */}
        <div className="md:hidden px-4 pb-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recently uploaded</h3>
            <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-orange-500"></div>
              </div>
              <div className="flex-1">
                <div className="text-gray-400 text-sm">Tap + to add your first meal of the day</div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Dashboard */}
        <div className="hidden md:block p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <Image 
                  src="/files/fluxuslogos/fluxusblacklogo.png" 
                  alt="Fluxus" 
                  width={40} 
                  height={40}
                  className="w-10 h-10"
                />
                Wellness Dashboard
              </h1>
              <p className="text-gray-600 text-lg">
                Track your daily progress and achieve your wellness goals
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Navigation - Mobile only */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="flex items-center justify-around py-2">
            <div className="flex flex-col items-center py-2">
              <div className="w-6 h-6 text-gray-900">🏠</div>
              <span className="text-xs text-gray-900 font-medium">Home</span>
            </div>
            <div className="flex flex-col items-center py-2">
              <div className="w-6 h-6 text-gray-400">📊</div>
              <span className="text-xs text-gray-400">Progress</span>
            </div>
            <div className="flex flex-col items-center py-2">
              <div className="w-6 h-6 text-gray-400">⚙️</div>
              <span className="text-xs text-gray-400">Settings</span>
            </div>
          </div>
          
          {/* Floating Action Button */}
          <div className="absolute -top-6 right-6">
            <button className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">+</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}