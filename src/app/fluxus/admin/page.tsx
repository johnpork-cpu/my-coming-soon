"use client";

import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";

interface PendingUser {
  id: string;
  username: string;
  createdAt: string;
}

export default function AdminPanel() {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [adminKey, setAdminKey] = useState("");

  useEffect(() => {
    // Check if admin key is in URL params
    const urlParams = new URLSearchParams(window.location.search);
    const key = urlParams.get('key');
    if (key) {
      setAdminKey(key);
    }
  }, []);

  useEffect(() => {
    if (adminKey) {
      loadPendingUsers();
    }
  }, [adminKey]);

  const loadPendingUsers = async () => {
    try {
      const response = await fetch("/api/fluxus/admin/pending-users", {
        headers: {
          "Authorization": `Bearer ${adminKey}`,
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          // Map the data to match the component's interface
          const users = result.data.map((user: { id: number; username: string; created_at: string }) => ({
            id: user.id.toString(),
            username: user.username,
            createdAt: user.created_at
          }));
          setPendingUsers(users);
        }
      } else {
        const error = await response.json();
        setError(error.error || "Failed to load pending users");
      }
    } catch {
      setError("Network error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const response = await fetch("/api/fluxus/admin/approve-user", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${adminKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userId })
      });

      if (response.ok) {
        setSuccess(`User approved successfully`);
        setPendingUsers(prev => prev.filter(u => u.id !== userId));
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError("Failed to approve user");
      }
    } catch {
      setError("Network error");
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const response = await fetch("/api/fluxus/admin/reject-user", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${adminKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userId })
      });

      if (response.ok) {
        setSuccess(`User rejected successfully`);
        setPendingUsers(prev => prev.filter(u => u.id !== userId));
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError("Failed to reject user");
      }
    } catch {
      setError("Network error");
    }
  };

  if (!adminKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-8 max-w-md w-full">
          <h1 className="text-2xl font-bold text-white mb-4">Admin Access Required</h1>
          <p className="text-gray-300 mb-6">
            Please provide the admin key to access this panel.
          </p>
          <div className="space-y-4">
            <input
              type="password"
              placeholder="Enter admin key"
              className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-gray-400"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  const input = e.target as HTMLInputElement;
                  setAdminKey(input.value);
                }
              }}
            />
            <p className="text-xs text-gray-400">
              Enter your admin key to access the panel
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center mr-3">
                <span className="text-xl font-bold text-white">A</span>
              </div>
              <h1 className="text-2xl font-bold text-white">Fluxus Admin Panel</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-gray-300">Admin Access</span>
              <button
                onClick={() => window.location.href = "/fluxus"}
                className="px-4 py-2 text-white border border-white/30 rounded-lg hover:bg-white/10 transition-colors"
              >
                Back to Fluxus
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300"
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg text-green-300"
          >
            {success}
          </motion.div>
        )}

        {/* Pending Users */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Pending User Approvals</h2>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="text-white">Loading pending users...</div>
            </div>
          ) : pendingUsers.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">✅</div>
              <p>No pending user approvals</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingUsers.map((user) => (
                <motion.div
                  key={user.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                >
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-white">{user.username}</h3>
                    <p className="text-sm text-gray-400">
                      Registered: {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button
                      onClick={() => handleApproveUser(user.id)}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleRejectUser(user.id)}
                      variant="outline"
                      className="border-red-500 text-red-400 hover:bg-red-500/10"
                    >
                      Reject
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Admin Info */}
        <div className="mt-8 bg-white/5 rounded-lg p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4">Admin Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-gray-400">Total Pending Users:</p>
              <p className="text-white font-medium">{pendingUsers.length}</p>
            </div>
            <div>
              <p className="text-gray-400">Last Updated:</p>
              <p className="text-white font-medium">{new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
