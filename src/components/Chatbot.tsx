import React, { useState, useRef, useEffect } from 'react';
import { getChatbotResponse } from '../services/geminiService';
import { ChatBubbleLeftRightIcon, PaperAirplaneIcon, XMarkIcon, SparklesIcon, ArrowPathIcon } from './icons';
import { User, Course, UserProgress } from '../types';

interface ChatbotProps {
    user: User | null;
    courses: Course[];
    userProgress: UserProgress;
}

export const Chatbot: React.FC<ChatbotProps> = ({ user, courses, userProgress }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
        { role: 'model', text: "Hi! I'm Bongi, your AI energy guide. Ask me anything about our courses or the Green Economy!" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setIsLoading(true);

        try {
            // Context building (simplified)
            const context = `User: ${user?.name}. Enrolled in ${Object.keys(userProgress).length} courses.`;

            const responseStream = getChatbotResponse([], userMessage); // Simplified history for now or pass actual history
            let fullResponse = '';

            // Add placeholder for streaming
            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of responseStream) {
                fullResponse += chunk;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text = fullResponse;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting to the energy grid (server). Please try again later." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 bg-[#D0A700] hover:bg-[#A68500] text-white p-4 rounded-full shadow-lg transition-transform transform hover:scale-110 z-50 flex items-center justify-center"
                    aria-label="Open Chatbot"
                >
                    <ChatBubbleLeftRightIcon className="h-8 w-8" />
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 w-full max-w-sm md:w-96 bg-white rounded-2xl shadow-2xl z-50 border border-gray-200 flex flex-col overflow-hidden h-[500px]">
                    {/* Header */}
                    <div className="bg-black p-4 flex justify-between items-center text-white border-b border-white/10">
                        <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-3 border border-primary/20">
                                <SparklesIcon className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-xs uppercase tracking-widest text-[#D0A700]">Bongi AI Guide</h3>
                                <p className="text-[10px] text-white/40 uppercase font-black tracking-tight">Expert Academy Assistant</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="bg-white/5 p-1.5 rounded-lg text-white/40 hover:text-white transition-all">
                            <XMarkIcon className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 bg-gray-50/30 backdrop-blur-sm space-y-4 scrollbar-thin">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${msg.role === 'user'
                                    ? 'bg-black text-white rounded-br-none shadow-lg'
                                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none shadow-md'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && messages[messages.length - 1].role === 'user' && (
                            <div className="flex justify-start">
                                <div className="bg-white text-gray-400 border border-gray-100 rounded-2xl p-3 rounded-bl-none shadow-sm flex items-center space-x-2">
                                    <div className="flex space-x-1">
                                        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce animation-delay-200"></div>
                                        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce animation-delay-400"></div>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Thinking</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t border-gray-100">
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full pl-5 pr-1.5 py-1.5 shadow-inner focus-within:border-primary/50 transition-all">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about renewable energy..."
                                className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-gray-700 placeholder-gray-400 font-medium"
                                disabled={isLoading}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                className={`p-2.5 rounded-full transition-all duration-300 ${input.trim()
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95'
                                    : 'bg-gray-200 text-gray-400 cursor-default'}`}
                            >
                                <PaperAirplaneIcon className="h-4 w-4 transform -rotate-45 translate-x-0.5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
