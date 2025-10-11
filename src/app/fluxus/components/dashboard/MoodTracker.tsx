"use client";

import React, { useState } from "react";
import { Button } from "@/app/fluxus/components/ui/button";
import { motion } from "framer-motion";

interface MoodTrackerProps {
  onMoodSubmit: (mood: number, note: string) => void;
  todayMood?: number;
  todayNote?: string;
}

const moodEmojis = ["😢", "😕", "😐", "🙂", "😊", "😄", "🤩", "🥳", "😍", "🤯"];
const moodLabels = ["Terrible", "Bad", "Poor", "Okay", "Fine", "Good", "Great", "Amazing", "Fantastic", "Perfect"];

export function MoodTracker({ onMoodSubmit, todayMood, todayNote }: MoodTrackerProps) {
  const [selectedMood, setSelectedMood] = useState<number | null>(todayMood || null);
  const [note, setNote] = useState(todayNote || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (selectedMood === null) return;
    
    setIsSubmitting(true);
    try {
      await onMoodSubmit(selectedMood, note);
      // Reset form after successful submission
      setNote("");
    } catch (error) {
      console.error("Failed to submit mood:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Today&apos;s Mood</h3>
      
      {todayMood !== undefined ? (
        <div className="text-center mb-4">
          <div className="text-4xl mb-2">{moodEmojis[todayMood - 1]}</div>
          <p className="text-white font-medium">{moodLabels[todayMood - 1]}</p>
          {todayNote && (
            <p className="text-gray-300 text-sm mt-2">&ldquo;{todayNote}&rdquo;</p>
          )}
          <Button
            variant="outline"
            size="sm"
            className="mt-3 text-white border-white/30 hover:bg-white/10"
            onClick={() => setSelectedMood(null)}
          >
            Change Mood
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <p className="text-gray-300 text-sm mb-3">How are you feeling today?</p>
            <div className="grid grid-cols-5 gap-2">
              {moodEmojis.map((emoji, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedMood(index + 1)}
                  className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl transition-all ${
                    selectedMood === index + 1
                      ? "bg-purple-500/30 border-2 border-purple-400"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {emoji}
                </motion.button>
              ))}
            </div>
            {selectedMood && (
              <p className="text-center text-white font-medium mt-2">
                {moodLabels[selectedMood - 1]}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 text-sm mb-2">Add a note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How was your day?"
              className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={3}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={selectedMood === null || isSubmitting}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            {isSubmitting ? "Saving..." : "Save Mood"}
          </Button>
        </>
      )}
    </div>
  );
}
