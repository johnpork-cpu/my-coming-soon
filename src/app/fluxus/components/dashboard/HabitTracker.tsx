"use client";

import React, { useState } from "react";
import { Button } from "@/app/fluxus/components/ui/button";
import { Input } from "@/app/fluxus/components/ui/input";
import { motion } from "framer-motion";

interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
  lastCompleted?: string;
}

interface HabitTrackerProps {
  habits: Habit[];
  onHabitToggle: (habitId: string, completed: boolean) => void;
  onAddHabit: (name: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitTracker({ habits, onHabitToggle, onAddHabit, onDeleteHabit }: HabitTrackerProps) {
  const [newHabitName, setNewHabitName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    
    setIsAdding(true);
    try {
      await onAddHabit(newHabitName.trim());
      setNewHabitName("");
    } catch (error) {
      console.error("Failed to add habit:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 7) return "🔥";
    if (streak >= 3) return "⚡";
    if (streak >= 1) return "✨";
    return "💫";
  };

  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Daily Habits</h3>
      
      {/* Add New Habit */}
      <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
        <div className="flex gap-2">
          <Input
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="New habit name"
            className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            onKeyPress={(e) => e.key === "Enter" && handleAddHabit()}
          />
          <Button
            onClick={handleAddHabit}
            disabled={!newHabitName.trim() || isAdding}
            size="sm"
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            {isAdding ? "Adding..." : "Add"}
          </Button>
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-3">
        {habits.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-2">🎯</div>
            <p>No habits yet. Add your first habit to get started!</p>
          </div>
        ) : (
          habits.map((habit) => (
            <motion.div
              key={habit.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
            >
              <div className="flex items-center gap-3 flex-1">
                <button
                  onClick={() => onHabitToggle(habit.id, !habit.completedToday)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    habit.completedToday
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-white/30 hover:border-white/50"
                  }`}
                >
                  {habit.completedToday && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                
                <div className="flex-1">
                  <p className={`font-medium ${habit.completedToday ? "text-green-400 line-through" : "text-white"}`}>
                    {habit.name}
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">
                      {getStreakEmoji(habit.streak)} {habit.streak} day streak
                    </span>
                    {habit.lastCompleted && (
                      <span className="text-gray-500">
                        • Last: {new Date(habit.lastCompleted).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDeleteHabit(habit.id)}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </Button>
            </motion.div>
          ))
        )}
      </div>

      {/* Stats */}
      {habits.length > 0 && (
        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-white">
                {habits.filter(h => h.completedToday).length}
              </p>
              <p className="text-sm text-gray-400">Completed Today</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {habits.length}
              </p>
              <p className="text-sm text-gray-400">Total Habits</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
