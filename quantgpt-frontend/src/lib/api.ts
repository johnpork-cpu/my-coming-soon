import axios, { AxiosError } from 'axios';

/**
 * API client for quantGPT backend
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: number;
}

export interface ChatRequest {
  message: string;
  sessionId: string;
  model?: string;
  temperature?: number;
  systemPrompt?: string;
  files?: File[];
}

export interface ChatResponse {
  response: string;
  sessionId: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface ModelInfo {
  id: string;
  name: string;
  description: string;
  maxTokens: number;
}

/**
 * Send a chat message to the backend
 */
export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  try {
    const formData = new FormData();
    formData.append('message', request.message);
    formData.append('sessionId', request.sessionId);
    
    if (request.model) {
      formData.append('model', request.model);
    }
    
    if (request.temperature !== undefined) {
      formData.append('temperature', request.temperature.toString());
    }
    
    if (request.systemPrompt) {
      formData.append('systemPrompt', request.systemPrompt);
    }
    
    if (request.files && request.files.length > 0) {
      request.files.forEach((file) => {
        formData.append('files', file);
      });
    }

    const response = await axios.post(`${API_URL}/api/chat`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to send message');
    }
    throw error;
  }
}

/**
 * Get available models
 */
export async function getModels(): Promise<ModelInfo[]> {
  try {
    const response = await axios.get(`${API_URL}/api/models`);
    return response.data.models;
  } catch (error) {
    console.error('Failed to fetch models:', error);
    return [];
  }
}

/**
 * Get chat history for a session
 */
export async function getChatHistory(sessionId: string): Promise<Message[]> {
  try {
    const response = await axios.get(`${API_URL}/api/history/${sessionId}`);
    return response.data.messages;
  } catch (error) {
    console.error('Failed to fetch chat history:', error);
    return [];
  }
}

/**
 * Create a new chat session
 */
export async function createSession(): Promise<string> {
  try {
    const response = await axios.post(`${API_URL}/api/session`);
    return response.data.sessionId;
  } catch (error) {
    console.error('Failed to create session:', error);
    return generateSessionId();
  }
}

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Upload and process files
 */
export async function uploadFiles(files: File[], sessionId: string): Promise<string[]> {
  try {
    const formData = new FormData();
    formData.append('sessionId', sessionId);
    
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await axios.post(`${API_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.fileIds;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to upload files');
    }
    throw error;
  }
}

