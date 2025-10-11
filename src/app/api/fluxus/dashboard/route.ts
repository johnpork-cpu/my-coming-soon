import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/app/fluxus/lib/auth";
import { executeQuery } from "@/app/fluxus/lib/database";
import { DashboardData, Mood, Steps, Exercise, Habit, Task } from "@/app/fluxus/lib/models";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const userId = auth.userId;
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

    // Get today's mood
    const todayMoods = await executeQuery<Array<Mood>>(
      `SELECT * FROM moods 
       WHERE user_id = ? AND DATE(created_at) = ? 
       ORDER BY created_at DESC LIMIT 1`,
      [userId, today]
    );

    // Get today's steps
    const todaySteps = await executeQuery<Array<Steps>>(
      `SELECT * FROM steps 
       WHERE user_id = ? AND date = ?`,
      [userId, today]
    );

    // Get recent exercises (last 7 days)
    const recentExercises = await executeQuery<Array<Exercise>>(
      `SELECT * FROM exercises 
       WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       ORDER BY created_at DESC LIMIT 10`,
      [userId]
    );

    // Get today's habits
    const todayHabits = await executeQuery<Array<Habit>>(
      `SELECT * FROM habits 
       WHERE user_id = ? AND DATE(created_at) = ?
       ORDER BY created_at DESC`,
      [userId, today]
    );

    // Get pending tasks
    const pendingTasks = await executeQuery<Array<Task>>(
      `SELECT * FROM tasks 
       WHERE user_id = ? AND status = 'pending'
       ORDER BY created_at DESC`,
      [userId]
    );

    // Get completed tasks (last 7 days)
    const completedTasks = await executeQuery<Array<Task>>(
      `SELECT * FROM tasks 
       WHERE user_id = ? AND status = 'completed' 
       AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       ORDER BY created_at DESC LIMIT 10`,
      [userId]
    );

    // Calculate habit streaks
    const habitStreaks: { [habitName: string]: number } = {};
    
    // Get all unique habit names for this user
    const habitNames = await executeQuery<Array<{habit_name: string}>>(
      `SELECT DISTINCT habit_name FROM habits WHERE user_id = ?`,
      [userId]
    );

    // Calculate streak for each habit
    for (const { habit_name } of habitNames) {
      const streakData = await executeQuery<Array<{created_at: Date, status: string}>>(
        `SELECT created_at, status FROM habits 
         WHERE user_id = ? AND habit_name = ?
         ORDER BY created_at DESC`,
        [userId, habit_name]
      );

      let streak = 0;
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);

      for (const entry of streakData) {
        const entryDate = new Date(entry.created_at);
        entryDate.setHours(0, 0, 0, 0);
        
        const daysDiff = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === streak && entry.status === 'completed') {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else if (daysDiff === streak + 1 && entry.status === 'completed') {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else {
          break;
        }
      }

      habitStreaks[habit_name] = streak;
    }

    const dashboardData: DashboardData = {
      todayMood: todayMoods[0] || undefined,
      todaySteps: todaySteps[0] || undefined,
      recentExercises,
      todayHabits,
      pendingTasks,
      completedTasks,
      habitStreaks
    };

    return NextResponse.json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    console.error("Dashboard data error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}