"use client";

import { useEffect, useRef, useCallback } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
    ImageIcon,
    CircleUserRound,
    Paperclip,
    SendIcon,
    XIcon,
    LoaderIcon,
    Sparkles,
    ChevronDown,
    Command,
    Trash2,
    FileText,
    Download,
    Copy,
    Monitor,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react";
import { sendChatMessage, generateSessionId, getModels, type Message } from "@/lib/api";

// Extended Message interface to include model info
interface ExtendedMessage extends Message {
    model?: string;
}
import Image from "next/image";

interface UseAutoResizeTextareaProps {
    minHeight: number;
    maxHeight?: number;
}

function useAutoResizeTextarea({
    minHeight,
    maxHeight,
}: UseAutoResizeTextareaProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = useCallback(
        (reset?: boolean) => {
            const textarea = textareaRef.current;
            if (!textarea) return;

            if (reset) {
                textarea.style.height = `${minHeight}px`;
                return;
            }

            textarea.style.height = `${minHeight}px`;
            const newHeight = Math.max(
                minHeight,
                Math.min(
                    textarea.scrollHeight,
                    maxHeight ?? Number.POSITIVE_INFINITY
                )
            );

            textarea.style.height = `${newHeight}px`;
        },
        [minHeight, maxHeight]
    );

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = `${minHeight}px`;
        }
    }, [minHeight]);

    useEffect(() => {
        const handleResize = () => adjustHeight();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [adjustHeight]);

    return { textareaRef, adjustHeight };
}

interface CommandSuggestion {
    icon: React.ReactNode;
    label: string;
    description: string;
    prefix: string;
}

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, containerClassName, showRing = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);
    
    return (
      <div className={cn(
        "relative",
        containerClassName
      )}>
        <textarea
          className={cn(
            "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "transition-all duration-200 ease-in-out",
            "placeholder:text-muted-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50",
            showRing ? "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" : "",
            className
          )}
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        {showRing && isFocused && (
          <motion.span 
            className="absolute inset-0 rounded-md pointer-events-none ring-2 ring-offset-0 ring-violet-500/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}

        {props.onChange && (
          <div 
            className="absolute bottom-2 right-2 opacity-0 w-2 h-2 bg-violet-500 rounded-full"
            style={{
              animation: 'none',
            }}
            id="textarea-ripple"
          />
        )}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

export function AnimatedAIChat() {
    const [value, setValue] = useState("");
    const [attachments, setAttachments] = useState<File[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const { textareaRef, adjustHeight } = useAutoResizeTextarea({
        minHeight: 60,
        maxHeight: 200,
    });
    const [inputFocused, setInputFocused] = useState(false);
    const modelSelectorRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [sessionId] = useState(() => generateSessionId());
    const [messages, setMessages] = useState<ExtendedMessage[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [selectedModel, setSelectedModel] = useState('gpt-5-nano');
    const [showModelSelector, setShowModelSelector] = useState(false);
    const [availableModels, setAvailableModels] = useState<any[]>([]);
    const [showCommandPalette, setShowCommandPalette] = useState(false);
    const commandPaletteRef = useRef<HTMLDivElement>(null);
    
    // Split chat feature
    const [isSplitMode, setIsSplitMode] = useState(false);
    const [leftMessages, setLeftMessages] = useState<ExtendedMessage[]>([]);
    const [rightMessages, setRightMessages] = useState<ExtendedMessage[]>([]);
    const [leftModel, setLeftModel] = useState('gpt-5-nano');
    const [rightModel, setRightModel] = useState('gpt-4o');
    const [leftValue, setLeftValue] = useState('');
    const [rightValue, setRightValue] = useState('');
    const [leftError, setLeftError] = useState<string | null>(null);
    const [rightError, setRightError] = useState<string | null>(null);
    
    // Split chat controls
    const [leftAttachments, setLeftAttachments] = useState<File[]>([]);
    const [rightAttachments, setRightAttachments] = useState<File[]>([]);
    const [leftShowModelSelector, setLeftShowModelSelector] = useState(false);
    const [rightShowModelSelector, setRightShowModelSelector] = useState(false);
    const [leftShowCommandPalette, setLeftShowCommandPalette] = useState(false);
    const [rightShowCommandPalette, setRightShowCommandPalette] = useState(false);
    const leftModelSelectorRef = useRef<HTMLDivElement>(null);
    const rightModelSelectorRef = useRef<HTMLDivElement>(null);
    const leftCommandPaletteRef = useRef<HTMLDivElement>(null);
    const rightCommandPaletteRef = useRef<HTMLDivElement>(null);
    const leftFileInputRef = useRef<HTMLInputElement>(null);
    const rightFileInputRef = useRef<HTMLInputElement>(null);

    // Auto-scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Fetch available models on mount
    useEffect(() => {
        const fetchModels = async () => {
            try {
                const models = await getModels();
                setAvailableModels(models);
            } catch (error) {
                console.error('Failed to fetch models:', error);
            }
        };
        fetchModels();
    }, []);

    // Get model logo
    const getModelLogo = (logo: string) => {
        const basePath = process.env.NODE_ENV === 'production' ? '/quantgpt' : '';
        return `${basePath}/logos/${logo}`;
    };

    // Command suggestions
    const commands = [
        {
            icon: <Trash2 className="w-4 h-4" />,
            label: "Clear Chat",
            description: "Clear all messages",
            action: () => {
                setMessages([]);
                setAttachments([]);
                setValue('');
                setShowCommandPalette(false);
            }
        },
        {
            icon: <FileText className="w-4 h-4" />,
            label: "Summarize",
            description: "Summarize conversation",
            action: () => {
                setValue('/summarize this conversation');
                setShowCommandPalette(false);
            }
        },
        {
            icon: <Copy className="w-4 h-4" />,
            label: "Copy Last Response",
            description: "Copy AI's last response",
            action: () => {
                const lastAIMessage = messages.filter(m => m.role === 'assistant').pop();
                if (lastAIMessage) {
                    navigator.clipboard.writeText(lastAIMessage.content);
                    setShowCommandPalette(false);
                }
            }
        },
        {
            icon: <Download className="w-4 h-4" />,
            label: "Export Chat",
            description: "Download chat history",
            action: () => {
                const chatText = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
                const blob = new Blob([chatText], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `quantGPT-chat-${new Date().toISOString().slice(0, 10)}.txt`;
                a.click();
                URL.revokeObjectURL(url);
                setShowCommandPalette(false);
            }
        },
        {
            icon: <Monitor className="w-4 h-4" />,
            label: isSplitMode ? "Merge Chats" : "Split Chat",
            description: isSplitMode ? "Merge into single chat" : "Split into two chats for comparison",
            action: () => {
                if (isSplitMode) {
                    // Merge chats - combine all messages
                    const allMessages = [...leftMessages, ...rightMessages].sort((a, b) => 
                        (a.timestamp || 0) - (b.timestamp || 0)
                    );
                    setMessages(allMessages);
                    setLeftMessages([]);
                    setRightMessages([]);
                    setLeftValue('');
                    setRightValue('');
                    setLeftError(null);
                    setRightError(null);
                } else {
                    // Split chat - move current messages to left side
                    setLeftMessages([...messages]);
                    setRightMessages([]);
                    setLeftValue(value);
                    setRightValue('');
                    setLeftError(error);
                    setRightError(null);
                    setMessages([]);
                    setValue('');
                    setError(null);
                }
                setIsSplitMode(!isSplitMode);
                setShowCommandPalette(false);
            }
        },
    ];

    const getSplitCommands = (side: 'left' | 'right') => [
        {
            icon: <Trash2 className="w-4 h-4" />,
            label: "Clear Chat",
            description: `Clear ${side} chat messages`,
            action: () => {
                if (side === 'left') {
                    setLeftMessages([]);
                    setLeftShowCommandPalette(false);
                } else {
                    setRightMessages([]);
                    setRightShowCommandPalette(false);
                }
            }
        },
        {
            icon: <FileText className="w-4 h-4" />,
            label: "Summarize",
            description: `Summarize ${side} conversation`,
            action: () => {
                if (side === 'left') {
                    setLeftValue('/summarize this conversation');
                    setLeftShowCommandPalette(false);
                } else {
                    setRightValue('/summarize this conversation');
                    setRightShowCommandPalette(false);
                }
            }
        },
        {
            icon: <Copy className="w-4 h-4" />,
            label: "Copy Last Response",
            description: `Copy AI's last response from ${side} chat`,
            action: () => {
                const messages = side === 'left' ? leftMessages : rightMessages;
                const lastAIMessage = messages.filter(m => m.role === 'assistant').pop();
                if (lastAIMessage) {
                    navigator.clipboard.writeText(lastAIMessage.content);
                    if (side === 'left') {
                        setLeftShowCommandPalette(false);
                    } else {
                        setRightShowCommandPalette(false);
                    }
                }
            }
        },
        {
            icon: <Download className="w-4 h-4" />,
            label: "Export Chat",
            description: `Download ${side} chat history`,
            action: () => {
                const messages = side === 'left' ? leftMessages : rightMessages;
                const chatText = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
                const blob = new Blob([chatText], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `quantGPT-${side}-chat-${new Date().toISOString().slice(0, 10)}.txt`;
                a.click();
                URL.revokeObjectURL(url);
                if (side === 'left') {
                    setLeftShowCommandPalette(false);
                } else {
                    setRightShowCommandPalette(false);
                }
            }
        },
    ];

    // Close model selector and command palette when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const modelButton = document.querySelector('[data-model-button]');
            const commandButton = document.querySelector('[data-command-button]');
            const leftModelButton = document.querySelector('[data-left-model-button]');
            const rightModelButton = document.querySelector('[data-right-model-button]');
            const leftCommandButton = document.querySelector('[data-left-command-button]');
            const rightCommandButton = document.querySelector('[data-right-command-button]');
            
            // Single chat controls
            if (modelSelectorRef.current && 
                !modelSelectorRef.current.contains(target) && 
                !modelButton?.contains(target)) {
                setShowModelSelector(false);
            }

            if (commandPaletteRef.current && 
                !commandPaletteRef.current.contains(target) && 
                !commandButton?.contains(target)) {
                setShowCommandPalette(false);
            }

            // Split chat controls
            if (leftModelSelectorRef.current && 
                !leftModelSelectorRef.current.contains(target) && 
                !leftModelButton?.contains(target)) {
                setLeftShowModelSelector(false);
            }

            if (rightModelSelectorRef.current && 
                !rightModelSelectorRef.current.contains(target) && 
                !rightModelButton?.contains(target)) {
                setRightShowModelSelector(false);
            }

            if (leftCommandPaletteRef.current && 
                !leftCommandPaletteRef.current.contains(target) && 
                !leftCommandButton?.contains(target)) {
                setLeftShowCommandPalette(false);
            }

            if (rightCommandPaletteRef.current && 
                !rightCommandPaletteRef.current.contains(target) && 
                !rightCommandButton?.contains(target)) {
                setRightShowCommandPalette(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);


    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) {
                handleSendMessage();
            }
        }
    };

    const handleSendMessage = async () => {
        if (!value.trim()) return;

        const userMessage = value.trim();
        setValue("");
        adjustHeight(true);
        setError(null);

        // Add user message to chat
        const newUserMessage: ExtendedMessage = {
            role: 'user',
            content: userMessage,
            timestamp: Date.now(),
        };
        setMessages(prev => [...prev, newUserMessage]);

        setIsTyping(true);

        try {
            const response = await sendChatMessage({
                message: userMessage,
                sessionId: sessionId,
                files: attachments,
                model: selectedModel,
            });

            // Add assistant response to chat
            const assistantMessage: ExtendedMessage = {
                role: 'assistant',
                content: response.response,
                timestamp: Date.now(),
                model: response.model || selectedModel,
            };
            setMessages(prev => [...prev, assistantMessage]);
            
            // Clear attachments after successful send
            setAttachments([]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to send message');
            console.error('Error sending message:', err);
        } finally {
            setIsTyping(false);
        }
    };

    const handleAttachFile = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            setAttachments(prev => [...prev, ...Array.from(files)]);
        }
        // Reset input value to allow selecting the same file again
        e.target.value = '';
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const handleSplitFileUpload = (files: FileList | null, side: 'left' | 'right') => {
        if (!files) return;
        const fileArray = Array.from(files);
        if (side === 'left') {
            setLeftAttachments(prev => [...prev, ...fileArray]);
        } else {
            setRightAttachments(prev => [...prev, ...fileArray]);
        }
    };

    const removeSplitAttachment = (index: number, side: 'left' | 'right') => {
        if (side === 'left') {
            setLeftAttachments(prev => prev.filter((_, i) => i !== index));
        } else {
            setRightAttachments(prev => prev.filter((_, i) => i !== index));
        }
    };

    const selectSplitModel = (modelId: string, side: 'left' | 'right') => {
        if (side === 'left') {
            setLeftModel(modelId);
            setLeftShowModelSelector(false);
        } else {
            setRightModel(modelId);
            setRightShowModelSelector(false);
        }
    };
    
    const selectModel = (modelId: string) => {
        setSelectedModel(modelId);
        setShowModelSelector(false);
    };

    const handleSplitSendMessage = async (messageText: string, side: 'left' | 'right') => {
        if (!messageText.trim()) return;

        const userMessage: ExtendedMessage = {
            role: 'user',
            content: messageText.trim(),
            timestamp: Date.now(),
        };

        const attachments = side === 'left' ? leftAttachments : rightAttachments;

        if (side === 'left') {
            setLeftValue("");
            setLeftError(null);
            setLeftMessages(prev => [...prev, userMessage]);
            setLeftAttachments([]); // Clear attachments after sending
        } else {
            setRightValue("");
            setRightError(null);
            setRightMessages(prev => [...prev, userMessage]);
            setRightAttachments([]); // Clear attachments after sending
        }

        try {
            const response = await sendChatMessage({
                message: messageText.trim(),
                sessionId: sessionId,
                files: attachments,
                model: side === 'left' ? leftModel : rightModel,
            });

            const assistantMessage: ExtendedMessage = {
                role: 'assistant',
                content: response.response,
                timestamp: Date.now(),
                model: response.model || (side === 'left' ? leftModel : rightModel),
            };

            if (side === 'left') {
                setLeftMessages(prev => [...prev, assistantMessage]);
            } else {
                setRightMessages(prev => [...prev, assistantMessage]);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            if (side === 'left') {
                setLeftError('Failed to send message');
            } else {
                setRightError('Failed to send message');
            }
        }
    };

    return (
        <div className="min-h-screen flex flex-col w-full items-center justify-center bg-transparent text-white p-4 sm:p-6 relative overflow-hidden">
            <div className="absolute inset-0 w-full h-full overflow-hidden">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full mix-blend-normal filter blur-[128px] animate-pulse" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full mix-blend-normal filter blur-[128px] animate-pulse delay-700" />
                <div className="absolute top-1/4 right-1/3 w-64 h-64 bg-fuchsia-500/10 rounded-full mix-blend-normal filter blur-[96px] animate-pulse delay-1000" />
            </div>
            <div className={`w-full ${isSplitMode ? 'max-w-6xl' : 'max-w-2xl'} mx-auto relative`}>
                <motion.div 
                    className="relative z-10 space-y-12"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    <div className="text-center space-y-3">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                            className="inline-block"
                        >
                            <h1 className="text-3xl font-medium tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white/90 to-white/40 pb-1">
                                How can I help today?
                            </h1>
                            <motion.div 
                                className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: "100%", opacity: 1 }}
                                transition={{ delay: 0.5, duration: 0.8 }}
                            />
                        </motion.div>
                        <motion.p 
                            className="text-sm text-white/40"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            Type a command or ask a question
                        </motion.p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm text-red-200"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Chat Messages Display */}
                    {isSplitMode ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {/* Left Chat */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-3 h-3 bg-violet-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-white/70">
                                        {availableModels.find(m => m.id === leftModel)?.name || 'Left Chat'}
                                    </span>
                                </div>
                                {leftMessages.length > 0 && (
                                    <motion.div
                                        className="space-y-3 max-h-[400px] overflow-y-auto px-2 py-3 rounded-xl"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        style={{
                                            scrollbarWidth: 'thin',
                                            scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
                                        }}
                                    >
                                        <AnimatePresence>
                                            {leftMessages.map((message, index) => (
                                                <motion.div
                                                    key={index}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ delay: index * 0.05 }}
                                                    className={cn(
                                                        "backdrop-blur-2xl rounded-2xl border p-3",
                                                        message.role === 'user'
                                                            ? "bg-white/[0.05] border-white/[0.08] ml-6"
                                                            : "bg-violet-500/[0.05] border-violet-500/[0.15] mr-6"
                                                    )}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className={cn(
                                                            "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0",
                                                            message.role === 'user'
                                                                ? "bg-white/10"
                                                                : "bg-violet-500/20"
                                                        )}>
                                                            {message.role === 'user' ? (
                                                                <CircleUserRound className="w-4 h-4 text-white/70" />
                                                            ) : (
                                                                <Sparkles className="w-4 h-4 text-violet-400" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs text-white/40 mb-1 flex items-center gap-2">
                                                                {message.role === 'user' ? (
                                                                    'You'
                                                                ) : (
                                                                    <>
                                                                        <span>quantGPT</span>
                                                                        {message.model && (
                                                                            <span className="px-1.5 py-0.5 bg-violet-500/20 text-violet-300 rounded text-[10px] font-medium">
                                                                                {availableModels.find(m => m.id === message.model)?.name || message.model}
                                                                            </span>
                                                                        )}
                                                                    </>
                                                                )}
                                                            </div>
                                                            <div className="text-sm text-white/90 whitespace-pre-wrap break-words">
                                                                {message.content}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </div>

                            {/* Right Chat */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-white/70">
                                        {availableModels.find(m => m.id === rightModel)?.name || 'Right Chat'}
                                    </span>
                                </div>
                                {rightMessages.length > 0 && (
                                    <motion.div
                                        className="space-y-3 max-h-[400px] overflow-y-auto px-2 py-3 rounded-xl"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        style={{
                                            scrollbarWidth: 'thin',
                                            scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
                                        }}
                                    >
                                        <AnimatePresence>
                                            {rightMessages.map((message, index) => (
                                                <motion.div
                                                    key={index}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ delay: index * 0.05 }}
                                                    className={cn(
                                                        "backdrop-blur-2xl rounded-2xl border p-3",
                                                        message.role === 'user'
                                                            ? "bg-white/[0.05] border-white/[0.08] ml-6"
                                                            : "bg-indigo-500/[0.05] border-indigo-500/[0.15] mr-6"
                                                    )}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className={cn(
                                                            "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0",
                                                            message.role === 'user'
                                                                ? "bg-white/10"
                                                                : "bg-indigo-500/20"
                                                        )}>
                                                            {message.role === 'user' ? (
                                                                <CircleUserRound className="w-4 h-4 text-white/70" />
                                                            ) : (
                                                                <Sparkles className="w-4 h-4 text-indigo-400" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs text-white/40 mb-1 flex items-center gap-2">
                                                                {message.role === 'user' ? (
                                                                    'You'
                                                                ) : (
                                                                    <>
                                                                        <span>quantGPT</span>
                                                                        {message.model && (
                                                                            <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-[10px] font-medium">
                                                                                {availableModels.find(m => m.id === message.model)?.name || message.model}
                                                                            </span>
                                                                        )}
                                                                    </>
                                                                )}
                                                            </div>
                                                            <div className="text-sm text-white/90 whitespace-pre-wrap break-words">
                                                                {message.content}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    ) : (
                        messages.length > 0 && (
                            <motion.div
                                className="space-y-3 sm:space-y-4 max-h-[400px] sm:max-h-[500px] overflow-y-auto px-2 py-3 sm:py-4 rounded-xl mb-4"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                style={{
                                    scrollbarWidth: 'thin',
                                    scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
                                }}
                            >
                                <AnimatePresence>
                                    {messages.map((message, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ delay: index * 0.05 }}
                                            className={cn(
                                                "backdrop-blur-2xl rounded-2xl border p-3 sm:p-4",
                                                message.role === 'user'
                                                    ? "bg-white/[0.05] border-white/[0.08] ml-6 sm:ml-12"
                                                    : "bg-violet-500/[0.05] border-violet-500/[0.15] mr-6 sm:mr-12"
                                            )}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={cn(
                                                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                                    message.role === 'user'
                                                        ? "bg-white/10"
                                                        : "bg-violet-500/20"
                                                )}>
                                                    {message.role === 'user' ? (
                                                        <CircleUserRound className="w-5 h-5 text-white/70" />
                                                    ) : (
                                                        <Sparkles className="w-5 h-5 text-violet-400" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs text-white/40 mb-1 flex items-center gap-2">
                                                        {message.role === 'user' ? (
                                                            'You'
                                                        ) : (
                                                            <>
                                                                <span>quantGPT</span>
                                                                {message.model && (
                                                                    <span className="px-1.5 py-0.5 bg-violet-500/20 text-violet-300 rounded text-[10px] font-medium">
                                                                        {availableModels.find(m => m.id === message.model)?.name || message.model}
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="text-sm text-white/90 whitespace-pre-wrap break-words">
                                                        {message.content}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                <div ref={messagesEndRef} />
                            </motion.div>
                        )
                    )}

                    <motion.div 
                        className="relative backdrop-blur-2xl bg-white/[0.02] rounded-2xl border border-white/[0.05] shadow-2xl"
                        initial={{ scale: 0.98 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        <AnimatePresence>
                            {showCommandPalette && (
                                <motion.div 
                                    ref={commandPaletteRef}
                                    className="absolute left-2 right-2 sm:left-4 sm:right-4 bottom-full mb-2 backdrop-blur-xl bg-black/90 rounded-xl z-50 shadow-2xl border border-white/10 overflow-hidden"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <div className="py-2 bg-gradient-to-b from-black/95 to-black/98">
                                        <div className="px-3 py-2 text-xs font-semibold text-white/50 uppercase tracking-wider">
                                            Quick Commands
                                        </div>
                                        {commands.map((command, index) => (
                                            <motion.div
                                                key={command.label}
                                                className="flex items-start gap-3 px-3 py-3 mx-2 rounded-lg transition-all cursor-pointer text-white/70 hover:bg-white/5 border border-transparent hover:border-white/10"
                                                onClick={command.action}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                                                    {command.icon}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-semibold text-sm">{command.label}</div>
                                                    <div className="text-xs text-white/40 mt-0.5">
                                                        {command.description}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                            {showModelSelector && (
                                <motion.div 
                                    ref={modelSelectorRef}
                                    className="absolute left-2 right-2 sm:left-4 sm:right-4 bottom-full mb-2 backdrop-blur-xl bg-black/90 rounded-xl z-50 shadow-2xl border border-white/10 overflow-hidden"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    transition={{ duration: 0.15 }}
                                    style={{
                                        maxHeight: 'min(400px, calc(100vh - 120px))',
                                        scrollbarWidth: 'thin',
                                        scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
                                    }}
                                >
                                    <div className="overflow-y-auto" style={{ maxHeight: 'min(350px, calc(100vh - 140px))' }}>
                                        <div className="px-3 py-2 text-xs font-semibold text-white/50 uppercase tracking-wider sticky top-0 bg-black/95 backdrop-blur-sm z-10 border-b border-white/10">
                                            Select AI Model
                                        </div>
                                        {availableModels
                                            .sort((a, b) => {
                                                // Group OpenAI models together
                                                if (a.category === 'OpenAI' && b.category === 'OpenAI') {
                                                    return a.id === 'gpt-5-nano' ? -1 : 1;
                                                }
                                                if (a.category === 'OpenAI') return -1;
                                                if (b.category === 'OpenAI') return 1;
                                                return 0;
                                            })
                                            .map((model, index) => (
                                            <motion.div
                                                key={model.id}
                                                className={cn(
                                                    "flex items-start gap-3 px-3 py-3 mx-2 rounded-lg transition-all cursor-pointer",
                                                    selectedModel === model.id 
                                                        ? "bg-violet-500/20 border border-violet-500/30 text-white shadow-lg shadow-violet-500/10" 
                                                        : "text-white/70 hover:bg-white/5 border border-transparent hover:border-white/10"
                                                )}
                                                onClick={() => selectModel(model.id)}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-white/10 flex items-center justify-center border border-white/10">
                                                    <img 
                                                        src={getModelLogo(model.logo)} 
                                                        alt={model.name}
                                                        className="w-9 h-9 object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <div className="font-semibold text-sm">{model.name}</div>
                                                        {selectedModel === model.id && (
                                                            <motion.div
                                                                initial={{ scale: 0 }}
                                                                animate={{ scale: 1 }}
                                                                className="w-2 h-2 rounded-full bg-violet-400"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-white/40 mt-0.5 line-clamp-1">
                                                        {model.description}
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/30">
                                                            {model.category}
                                                        </span>
                                                        <span className="text-[10px] text-white/20">
                                                            {model.maxTokens.toLocaleString()} tokens
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {isSplitMode ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-3 sm:p-4">
                                {/* Left Chat Controls */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-violet-500 rounded-full"></div>
                                            <span className="text-xs text-white/50">
                                                {availableModels.find(m => m.id === leftModel)?.name || 'Left Chat'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* Left Chat Input Area */}
                                    <div className="relative backdrop-blur-2xl bg-white/[0.02] rounded-2xl border border-white/[0.05] shadow-2xl">
                                        <div className="flex items-center gap-2 p-3 border-b border-white/10">
                                            {/* File Upload */}
                                            <motion.button
                                                type="button"
                                                onClick={() => leftFileInputRef.current?.click()}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                className="p-2 rounded-lg text-white/60 hover:text-white/90 transition-colors hover:bg-white/5"
                                            >
                                                <Paperclip className="w-4 h-4" />
                                            </motion.button>
                                            <input
                                                ref={leftFileInputRef}
                                                type="file"
                                                multiple
                                                accept="*/*"
                                                onChange={(e) => handleSplitFileUpload(e.target.files, 'left')}
                                                className="hidden"
                                            />

                                            {/* Commands */}
                                            <div className="relative">
                                                <motion.button
                                                    type="button"
                                                    data-left-command-button
                                                    onClick={() => setLeftShowCommandPalette(!leftShowCommandPalette)}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    className={cn(
                                                        "p-2 rounded-lg text-white/60 hover:text-white/90 transition-colors hover:bg-white/5",
                                                        leftShowCommandPalette && "bg-violet-500/20 text-white"
                                                    )}
                                                >
                                                    <Command className="w-4 h-4" />
                                                </motion.button>

                                                {leftShowCommandPalette && (
                                                    <motion.div 
                                                        ref={leftCommandPaletteRef}
                                                        className="absolute left-0 bottom-full mb-2 backdrop-blur-xl bg-black/90 rounded-xl z-50 shadow-2xl border border-white/10 overflow-hidden min-w-[200px]"
                                                        initial={{ opacity: 0, y: 5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 5 }}
                                                        transition={{ duration: 0.15 }}
                                                    >
                                                        <div className="py-2">
                                                            {getSplitCommands('left').map((command, index) => (
                                                                <motion.button
                                                                    key={index}
                                                                    className="w-full flex items-center gap-3 px-3 py-2 text-left text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                                                                    onClick={command.action}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: index * 0.03 }}
                                                                >
                                                                    {command.icon}
                                                                    <div>
                                                                        <div className="text-sm font-medium">{command.label}</div>
                                                                        <div className="text-xs text-white/40">{command.description}</div>
                                                                    </div>
                                                                </motion.button>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </div>

                                            {/* Model Selector */}
                                            <div className="relative">
                                                <motion.button
                                                    type="button"
                                                    data-left-model-button
                                                    onClick={() => setLeftShowModelSelector(!leftShowModelSelector)}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    className={cn(
                                                        "flex items-center gap-1.5 px-2 py-1.5 text-white/60 hover:text-white/90 rounded-lg transition-all relative group border border-white/10",
                                                        leftShowModelSelector && "bg-violet-500/20 text-white border-violet-500/30"
                                                    )}
                                                >
                                                    <Sparkles className="w-3.5 h-3.5" />
                                                    <span className="text-xs font-medium">
                                                        {availableModels.find(m => m.id === leftModel)?.name || 'Model'}
                                                    </span>
                                                    <ChevronDown className={cn(
                                                        "w-3 h-3 transition-transform",
                                                        leftShowModelSelector && "rotate-180"
                                                    )} />
                                                </motion.button>

                                                {leftShowModelSelector && (
                                                    <motion.div 
                                                        ref={leftModelSelectorRef}
                                                        className="absolute left-0 bottom-full mb-2 backdrop-blur-xl bg-black/90 rounded-xl z-50 shadow-2xl border border-white/10 overflow-hidden"
                                                        initial={{ opacity: 0, y: 5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 5 }}
                                                        transition={{ duration: 0.15 }}
                                                        style={{
                                                            maxHeight: 'min(300px, calc(100vh - 120px))',
                                                            scrollbarWidth: 'thin',
                                                            scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
                                                        }}
                                                    >
                                                        <div className="overflow-y-auto" style={{ maxHeight: 'min(250px, calc(100vh - 140px))' }}>
                                                            <div className="px-3 py-2 text-xs font-semibold text-white/50 uppercase tracking-wider sticky top-0 bg-black/95 backdrop-blur-sm z-10 border-b border-white/10">
                                                                Select AI Model
                                                            </div>
                                                            {availableModels.map((model, index) => (
                                                                <motion.div
                                                                    key={model.id}
                                                                    className={cn(
                                                                        "flex items-start gap-3 px-3 py-3 mx-2 rounded-lg transition-all cursor-pointer",
                                                                        leftModel === model.id 
                                                                            ? "bg-violet-500/20 border border-violet-500/30 text-white shadow-lg shadow-violet-500/10" 
                                                                            : "text-white/70 hover:bg-white/5 border border-transparent hover:border-white/10"
                                                                    )}
                                                                    onClick={() => selectSplitModel(model.id, 'left')}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: index * 0.03 }}
                                                                    whileHover={{ scale: 1.02 }}
                                                                    whileTap={{ scale: 0.98 }}
                                                                >
                                                                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-white/10 flex items-center justify-center border border-white/10">
                                                                        <img 
                                                                            src={getModelLogo(model.logo)} 
                                                                            alt={model.name}
                                                                            className="w-7 h-7 object-cover"
                                                                        />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2">
                                                                            <div className="font-semibold text-sm">{model.name}</div>
                                                                            {leftModel === model.id && (
                                                                                <motion.div
                                                                                    initial={{ scale: 0 }}
                                                                                    animate={{ scale: 1 }}
                                                                                    className="w-2 h-2 rounded-full bg-violet-400"
                                                                                />
                                                                            )}
                                                                        </div>
                                                                        <div className="text-xs text-white/40 mt-0.5 line-clamp-1">
                                                                            {model.description}
                                                                        </div>
                                                                    </div>
                                                                </motion.div>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </div>

                                            {/* Send Button */}
                                            <motion.button
                                                type="button"
                                                onClick={() => handleSplitSendMessage(leftValue, 'left')}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.98 }}
                                                disabled={!leftValue.trim()}
                                                className={cn(
                                                    "px-3 py-2 rounded-lg text-xs font-medium transition-all",
                                                    "flex items-center gap-1.5",
                                                    leftValue.trim()
                                                        ? "bg-white text-[#0A0A0B] shadow-lg shadow-white/10"
                                                        : "bg-white/[0.05] text-white/40"
                                                )}
                                            >
                                                <SendIcon className="w-3.5 h-3.5" />
                                            </motion.button>
                                        </div>

                                        <div className="p-3">
                                            <Textarea
                                                value={leftValue}
                                                onChange={(e) => setLeftValue(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" && !e.shiftKey) {
                                                        e.preventDefault();
                                                        if (leftValue.trim()) {
                                                            handleSplitSendMessage(leftValue, 'left');
                                                        }
                                                    }
                                                }}
                                                placeholder="Ask left chat..."
                                                containerClassName="w-full"
                                                className={cn(
                                                    "w-full px-3 py-2",
                                                    "resize-none",
                                                    "bg-transparent",
                                                    "border-none",
                                                    "text-white/90 text-sm",
                                                    "focus:outline-none",
                                                    "placeholder:text-white/20",
                                                    "min-h-[50px]"
                                                )}
                                                showRing={false}
                                            />
                                        </div>

                                        {/* Left Attachments */}
                                        <AnimatePresence>
                                            {leftAttachments.length > 0 && (
                                                <motion.div 
                                                    className="px-4 pb-3 flex gap-2 flex-wrap"
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                >
                                                    {leftAttachments.map((file, index) => (
                                                        <motion.div
                                                            key={index}
                                                            className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10"
                                                            initial={{ opacity: 0, scale: 0.8 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            exit={{ opacity: 0, scale: 0.8 }}
                                                        >
                                                            <ImageIcon className="w-4 h-4 text-white/60" />
                                                            <span className="text-xs text-white/80 truncate max-w-[120px]">
                                                                {file.name}
                                                            </span>
                                                            <button
                                                                onClick={() => removeSplitAttachment(index, 'left')}
                                                                className="p-1 hover:bg-white/10 rounded transition-colors"
                                                            >
                                                                <XIcon className="w-3 h-3 text-white/60" />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Right Chat Controls */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                                            <span className="text-xs text-white/50">
                                                {availableModels.find(m => m.id === rightModel)?.name || 'Right Chat'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* Right Chat Input Area */}
                                    <div className="relative backdrop-blur-2xl bg-white/[0.02] rounded-2xl border border-white/[0.05] shadow-2xl">
                                        <div className="flex items-center gap-2 p-3 border-b border-white/10">
                                            {/* File Upload */}
                                            <motion.button
                                                type="button"
                                                onClick={() => rightFileInputRef.current?.click()}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                className="p-2 rounded-lg text-white/60 hover:text-white/90 transition-colors hover:bg-white/5"
                                            >
                                                <Paperclip className="w-4 h-4" />
                                            </motion.button>
                                            <input
                                                ref={rightFileInputRef}
                                                type="file"
                                                multiple
                                                accept="*/*"
                                                onChange={(e) => handleSplitFileUpload(e.target.files, 'right')}
                                                className="hidden"
                                            />

                                            {/* Commands */}
                                            <div className="relative">
                                                <motion.button
                                                    type="button"
                                                    data-right-command-button
                                                    onClick={() => setRightShowCommandPalette(!rightShowCommandPalette)}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    className={cn(
                                                        "p-2 rounded-lg text-white/60 hover:text-white/90 transition-colors hover:bg-white/5",
                                                        rightShowCommandPalette && "bg-indigo-500/20 text-white"
                                                    )}
                                                >
                                                    <Command className="w-4 h-4" />
                                                </motion.button>

                                                {rightShowCommandPalette && (
                                                    <motion.div 
                                                        ref={rightCommandPaletteRef}
                                                        className="absolute left-0 bottom-full mb-2 backdrop-blur-xl bg-black/90 rounded-xl z-50 shadow-2xl border border-white/10 overflow-hidden min-w-[200px]"
                                                        initial={{ opacity: 0, y: 5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 5 }}
                                                        transition={{ duration: 0.15 }}
                                                    >
                                                        <div className="py-2">
                                                            {getSplitCommands('right').map((command, index) => (
                                                                <motion.button
                                                                    key={index}
                                                                    className="w-full flex items-center gap-3 px-3 py-2 text-left text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                                                                    onClick={command.action}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: index * 0.03 }}
                                                                >
                                                                    {command.icon}
                                                                    <div>
                                                                        <div className="text-sm font-medium">{command.label}</div>
                                                                        <div className="text-xs text-white/40">{command.description}</div>
                                                                    </div>
                                                                </motion.button>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </div>

                                            {/* Model Selector */}
                                            <div className="relative">
                                                <motion.button
                                                    type="button"
                                                    data-right-model-button
                                                    onClick={() => setRightShowModelSelector(!rightShowModelSelector)}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    className={cn(
                                                        "flex items-center gap-1.5 px-2 py-1.5 text-white/60 hover:text-white/90 rounded-lg transition-all relative group border border-white/10",
                                                        rightShowModelSelector && "bg-indigo-500/20 text-white border-indigo-500/30"
                                                    )}
                                                >
                                                    <Sparkles className="w-3.5 h-3.5" />
                                                    <span className="text-xs font-medium">
                                                        {availableModels.find(m => m.id === rightModel)?.name || 'Model'}
                                                    </span>
                                                    <ChevronDown className={cn(
                                                        "w-3 h-3 transition-transform",
                                                        rightShowModelSelector && "rotate-180"
                                                    )} />
                                                </motion.button>

                                                {rightShowModelSelector && (
                                                    <motion.div 
                                                        ref={rightModelSelectorRef}
                                                        className="absolute left-0 bottom-full mb-2 backdrop-blur-xl bg-black/90 rounded-xl z-50 shadow-2xl border border-white/10 overflow-hidden"
                                                        initial={{ opacity: 0, y: 5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 5 }}
                                                        transition={{ duration: 0.15 }}
                                                        style={{
                                                            maxHeight: 'min(300px, calc(100vh - 120px))',
                                                            scrollbarWidth: 'thin',
                                                            scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
                                                        }}
                                                    >
                                                        <div className="overflow-y-auto" style={{ maxHeight: 'min(250px, calc(100vh - 140px))' }}>
                                                            <div className="px-3 py-2 text-xs font-semibold text-white/50 uppercase tracking-wider sticky top-0 bg-black/95 backdrop-blur-sm z-10 border-b border-white/10">
                                                                Select AI Model
                                                            </div>
                                                            {availableModels.map((model, index) => (
                                                                <motion.div
                                                                    key={model.id}
                                                                    className={cn(
                                                                        "flex items-start gap-3 px-3 py-3 mx-2 rounded-lg transition-all cursor-pointer",
                                                                        rightModel === model.id 
                                                                            ? "bg-indigo-500/20 border border-indigo-500/30 text-white shadow-lg shadow-indigo-500/10" 
                                                                            : "text-white/70 hover:bg-white/5 border border-transparent hover:border-white/10"
                                                                    )}
                                                                    onClick={() => selectSplitModel(model.id, 'right')}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: index * 0.03 }}
                                                                    whileHover={{ scale: 1.02 }}
                                                                    whileTap={{ scale: 0.98 }}
                                                                >
                                                                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-white/10 flex items-center justify-center border border-white/10">
                                                                        <img 
                                                                            src={getModelLogo(model.logo)} 
                                                                            alt={model.name}
                                                                            className="w-7 h-7 object-cover"
                                                                        />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2">
                                                                            <div className="font-semibold text-sm">{model.name}</div>
                                                                            {rightModel === model.id && (
                                                                                <motion.div
                                                                                    initial={{ scale: 0 }}
                                                                                    animate={{ scale: 1 }}
                                                                                    className="w-2 h-2 rounded-full bg-indigo-400"
                                                                                />
                                                                            )}
                                                                        </div>
                                                                        <div className="text-xs text-white/40 mt-0.5 line-clamp-1">
                                                                            {model.description}
                                                                        </div>
                                                                    </div>
                                                                </motion.div>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </div>

                                            {/* Send Button */}
                                            <motion.button
                                                type="button"
                                                onClick={() => handleSplitSendMessage(rightValue, 'right')}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.98 }}
                                                disabled={!rightValue.trim()}
                                                className={cn(
                                                    "px-3 py-2 rounded-lg text-xs font-medium transition-all",
                                                    "flex items-center gap-1.5",
                                                    rightValue.trim()
                                                        ? "bg-white text-[#0A0A0B] shadow-lg shadow-white/10"
                                                        : "bg-white/[0.05] text-white/40"
                                                )}
                                            >
                                                <SendIcon className="w-3.5 h-3.5" />
                                            </motion.button>
                                        </div>

                                        <div className="p-3">
                                            <Textarea
                                                value={rightValue}
                                                onChange={(e) => setRightValue(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" && !e.shiftKey) {
                                                        e.preventDefault();
                                                        if (rightValue.trim()) {
                                                            handleSplitSendMessage(rightValue, 'right');
                                                        }
                                                    }
                                                }}
                                                placeholder="Ask right chat..."
                                                containerClassName="w-full"
                                                className={cn(
                                                    "w-full px-3 py-2",
                                                    "resize-none",
                                                    "bg-transparent",
                                                    "border-none",
                                                    "text-white/90 text-sm",
                                                    "focus:outline-none",
                                                    "placeholder:text-white/20",
                                                    "min-h-[50px]"
                                                )}
                                                showRing={false}
                                            />
                                        </div>

                                        {/* Right Attachments */}
                                        <AnimatePresence>
                                            {rightAttachments.length > 0 && (
                                                <motion.div 
                                                    className="px-4 pb-3 flex gap-2 flex-wrap"
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                >
                                                    {rightAttachments.map((file, index) => (
                                                        <motion.div
                                                            key={index}
                                                            className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10"
                                                            initial={{ opacity: 0, scale: 0.8 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            exit={{ opacity: 0, scale: 0.8 }}
                                                        >
                                                            <ImageIcon className="w-4 h-4 text-white/60" />
                                                            <span className="text-xs text-white/80 truncate max-w-[120px]">
                                                                {file.name}
                                                            </span>
                                                            <button
                                                                onClick={() => removeSplitAttachment(index, 'right')}
                                                                className="p-1 hover:bg-white/10 rounded transition-colors"
                                                            >
                                                                <XIcon className="w-3 h-3 text-white/60" />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-3 sm:p-4">
                                <Textarea
                                    ref={textareaRef}
                                    value={value}
                                    onChange={(e) => {
                                        setValue(e.target.value);
                                        adjustHeight();
                                    }}
                                    onKeyDown={handleKeyDown}
                                    onFocus={() => setInputFocused(true)}
                                    onBlur={() => setInputFocused(false)}
                                    placeholder="Ask quantGPT a question..."
                                    containerClassName="w-full"
                                    className={cn(
                                        "w-full px-3 sm:px-4 py-2 sm:py-3",
                                        "resize-none",
                                        "bg-transparent",
                                        "border-none",
                                        "text-white/90 text-sm",
                                        "focus:outline-none",
                                        "placeholder:text-white/20",
                                        "min-h-[50px] sm:min-h-[60px]"
                                    )}
                                    style={{
                                        overflow: "hidden",
                                    }}
                                    showRing={false}
                                />
                            </div>
                        )}

                        <AnimatePresence>
                            {attachments.length > 0 && (
                                <motion.div 
                                    className="px-4 pb-3 flex gap-2 flex-wrap"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                >
                                    {attachments.map((file, index) => (
                                        <motion.div
                                            key={index}
                                            className="flex items-center gap-2 text-xs bg-white/[0.03] py-1.5 px-3 rounded-lg text-white/70"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                        >
                                            <span>{file.name}</span>
                                            <button 
                                                onClick={() => removeAttachment(index)}
                                                className="text-white/40 hover:text-white transition-colors"
                                            >
                                                <XIcon className="w-3 h-3" />
                                            </button>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="p-3 sm:p-4 border-t border-white/[0.05] flex items-center justify-between gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    multiple
                                    className="hidden"
                                    accept=".pdf,.txt,.doc,.docx,.csv,.json,.md,.jpg,.jpeg,.png,.gif,.webp,.svg"
                                />
                                <motion.button
                                    type="button"
                                    onClick={handleAttachFile}
                                    whileTap={{ scale: 0.94 }}
                                    className="p-2 text-white/40 hover:text-white/90 rounded-lg transition-colors relative group"
                                >
                                    <Paperclip className="w-4 h-4" />
                                    <motion.span
                                        className="absolute inset-0 bg-white/[0.05] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        layoutId="button-highlight"
                                    />
                                </motion.button>
                                <motion.button
                                    type="button"
                                    data-command-button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowCommandPalette(prev => !prev);
                                    }}
                                    whileTap={{ scale: 0.94 }}
                                    className={cn(
                                        "p-2 text-white/40 hover:text-white/90 rounded-lg transition-colors relative group",
                                        showCommandPalette && "bg-white/10 text-white/90"
                                    )}
                                >
                                    <Command className="w-4 h-4" />
                                    <motion.span
                                        className="absolute inset-0 bg-white/[0.05] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        layoutId="button-highlight"
                                    />
                                </motion.button>
                                <motion.button
                                    type="button"
                                    data-model-button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowModelSelector(prev => !prev);
                                    }}
                                    whileTap={{ scale: 0.94 }}
                                    className={cn(
                                        "flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 text-white/60 hover:text-white/90 rounded-lg transition-all relative group border border-white/10",
                                        showModelSelector && "bg-violet-500/20 text-white border-violet-500/30"
                                    )}
                                >
                                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    <span className="text-[11px] sm:text-xs font-medium hidden sm:inline">
                                        {availableModels.find(m => m.id === selectedModel)?.name || 'Model'}
                                    </span>
                                    <ChevronDown className={cn(
                                        "w-3 h-3 transition-transform",
                                        showModelSelector && "rotate-180"
                                    )} />
                                </motion.button>
                            </div>
                            
                            <motion.button
                                type="button"
                                onClick={handleSendMessage}
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.98 }}
                                disabled={isTyping || !value.trim()}
                                className={cn(
                                    "px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all",
                                    "flex items-center gap-1.5 sm:gap-2",
                                    value.trim()
                                        ? "bg-white text-[#0A0A0B] shadow-lg shadow-white/10"
                                        : "bg-white/[0.05] text-white/40"
                                )}
                            >
                                {isTyping ? (
                                    <LoaderIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-[spin_2s_linear_infinite]" />
                                ) : (
                                    <SendIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                )}
                                <span>Send</span>
                            </motion.button>
                        </div>
                    </motion.div>

                </motion.div>
            </div>

            <AnimatePresence>
                {isTyping && (
                    <motion.div 
                        className="fixed bottom-8 mx-auto transform -translate-x-1/2 backdrop-blur-2xl bg-white/[0.02] rounded-full px-4 py-2 shadow-lg border border-white/[0.05]"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-7 rounded-full bg-white/[0.05] flex items-center justify-center text-center">
                                <span className="text-xs font-medium text-white/90 mb-0.5">AI</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <span>Thinking</span>
                                <TypingDots />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {inputFocused && (
                <motion.div 
                    className="fixed w-[50rem] h-[50rem] rounded-full pointer-events-none z-0 opacity-[0.02] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 blur-[96px]"
                    animate={{
                        x: mousePosition.x - 400,
                        y: mousePosition.y - 400,
                    }}
                    transition={{
                        type: "spring",
                        damping: 25,
                        stiffness: 150,
                        mass: 0.5,
                    }}
                />
            )}
        </div>
    );
}

function TypingDots() {
    return (
        <div className="flex items-center ml-1">
            {[1, 2, 3].map((dot) => (
                <motion.div
                    key={dot}
                    className="w-1.5 h-1.5 bg-white/90 rounded-full mx-0.5"
                    initial={{ opacity: 0.3 }}
                    animate={{ 
                        opacity: [0.3, 0.9, 0.3],
                        scale: [0.85, 1.1, 0.85]
                    }}
                    transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: dot * 0.15,
                        ease: "easeInOut",
                    }}
                    style={{
                        boxShadow: "0 0 4px rgba(255, 255, 255, 0.3)"
                    }}
                />
            ))}
        </div>
    );
}

