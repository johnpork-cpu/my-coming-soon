"use client";

import React, { useState } from "react";
import { Button } from "@/app/fluxus/components/ui/button";
import { Input } from "@/app/fluxus/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

interface Task {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  status: "pending" | "completed";
  note?: string;
  grade?: number;
  createdAt: string;
}

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (title: string, difficulty: "easy" | "medium" | "hard", note: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onGradeTask: (taskId: string, grade: number) => void;
}

const difficultyColors = {
  easy: "text-green-400",
  medium: "text-yellow-400",
  hard: "text-red-400"
};

const difficultyLabels = {
  easy: "Easy",
  medium: "Medium", 
  hard: "Hard"
};

export function TaskManager({ tasks, onAddTask, onToggleTask, onDeleteTask, onGradeTask }: TaskManagerProps) {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDifficulty, setNewTaskDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [newTaskNote, setNewTaskNote] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;
    
    setIsAdding(true);
    try {
      await onAddTask(newTaskTitle.trim(), newTaskDifficulty, newTaskNote.trim());
      setNewTaskTitle("");
      setNewTaskNote("");
      setShowAddForm(false);
    } catch (error) {
      console.error("Failed to add task:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const pendingTasks = tasks.filter(t => t.status === "pending");
  const completedTasks = tasks.filter(t => t.status === "completed");

  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Daily Tasks</h3>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          size="sm"
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
        >
          {showAddForm ? "Cancel" : "Add Task"}
        </Button>
      </div>

      {/* Add Task Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10 space-y-3"
          >
            <Input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task title"
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              onKeyPress={(e) => e.key === "Enter" && handleAddTask()}
            />
            
            <div className="flex gap-2">
              {(["easy", "medium", "hard"] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => setNewTaskDifficulty(diff)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    newTaskDifficulty === diff
                      ? "bg-purple-500 text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  {difficultyLabels[diff]}
                </button>
              ))}
            </div>

            <Input
              value={newTaskNote}
              onChange={(e) => setNewTaskNote(e.target.value)}
              placeholder="Optional note"
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />

            <div className="flex gap-2">
              <Button
                onClick={handleAddTask}
                disabled={!newTaskTitle.trim() || isAdding}
                size="sm"
                className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
              >
                {isAdding ? "Adding..." : "Add Task"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tasks List */}
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-2">📝</div>
            <p>No tasks yet. Add your first task to get started!</p>
          </div>
        ) : (
          <>
            {/* Pending Tasks */}
            {pendingTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
              >
                <div className="flex items-center gap-3 flex-1">
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="w-6 h-6 rounded-full border-2 border-white/30 hover:border-white/50 flex items-center justify-center"
                  />
                  
                  <div className="flex-1">
                    <p className="text-white font-medium">{task.title}</p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className={difficultyColors[task.difficulty]}>
                        {difficultyLabels[task.difficulty]}
                      </span>
                      {task.note && (
                        <span className="text-gray-400">• {task.note}</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteTask(task.id)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              </motion.div>
            ))}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-400 mb-3">Completed Today</h4>
                {completedTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20 mb-2"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      
                      <div className="flex-1">
                        <p className="text-green-400 font-medium line-through">{task.title}</p>
                        <div className="flex items-center gap-2 text-sm">
                          <span className={difficultyColors[task.difficulty]}>
                            {difficultyLabels[task.difficulty]}
                          </span>
                          {task.grade && (
                            <span className="text-yellow-400">Grade: {task.grade}/10</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {!task.grade && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onGradeTask(task.id, 8)} // Default grade
                        className="text-yellow-400 border-yellow-400/30 hover:bg-yellow-500/10"
                      >
                        Grade
                      </Button>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Stats */}
      {tasks.length > 0 && (
        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-white">{pendingTasks.length}</p>
              <p className="text-sm text-gray-400">Pending</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-400">{completedTasks.length}</p>
              <p className="text-sm text-gray-400">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0}%
              </p>
              <p className="text-sm text-gray-400">Success Rate</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
