"use client";

import React, { useState } from "react";
import { Button } from "@/app/fluxus/components/ui/button";
import { Input } from "@/app/fluxus/components/ui/input";
import { motion } from "framer-motion";

interface StepsTrackerProps {
  onStepsSubmit: (steps: number) => void;
  todaySteps?: number;
  goal?: number;
}

export function StepsTracker({ onStepsSubmit, todaySteps, goal = 10000 }: StepsTrackerProps) {
  const [steps, setSteps] = useState(todaySteps?.toString() || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const stepsNum = parseInt(steps);
    if (isNaN(stepsNum) || stepsNum < 0) return;
    
    setIsSubmitting(true);
    try {
      await onStepsSubmit(stepsNum);
      // Don't reset steps if we're editing
    } catch (error) {
      console.error("Failed to submit steps:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = todaySteps ? Math.min((todaySteps / goal) * 100, 100) : 0;

  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Daily Steps</h3>
      
      {todaySteps !== undefined ? (
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">{todaySteps.toLocaleString()}</div>
            <p className="text-gray-300 text-sm">steps today</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-300">Progress</span>
              <span className="text-white">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
              />
            </div>
            <p className="text-xs text-gray-400 text-center">
              Goal: {goal.toLocaleString()} steps
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full text-white border-white/30 hover:bg-white/10"
            onClick={() => setSteps("")}
          >
            Update Steps
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-4xl mb-2">👟</div>
            <p className="text-gray-300 text-sm">Log your steps for today</p>
          </div>

          <div>
            <label className="block text-gray-300 text-sm mb-2">Steps Count</label>
            <Input
              type="number"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="Enter steps"
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              min="0"
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!steps || isSubmitting}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
          >
            {isSubmitting ? "Saving..." : "Save Steps"}
          </Button>
        </div>
      )}
    </div>
  );
}
