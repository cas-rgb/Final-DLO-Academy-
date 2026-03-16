import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, SparklesIcon } from '@heroicons/react/24/solid';

const MOCK_RESPONSES: Record<string, string> = {
    "default": "I can help you with DLO Energy Academy content, South African energy regulations (REIPPPP), and renewable technologies. What would you like to know?",
    "solar": "Solar PV potency in South Africa is excellent. The average annual solar radiation is approximately 2,500 kWh/m². DLO's 'Solar PV Technical' course covers this in Module 2.",
    "wind": "Wind energy potential is highest along the coastal regions of the Eastern and Western Cape. Our 'Wind Energy Fundamentals' course breaks down turbine mechanics and site selection.",
    "grid": "Grid stability is a key focus. The Just Energy Transition (JET) plan emphasizes upgrading transmission infrastructure to handle variable renewable loads.",
    "career": "The renewable sector is booming. Technical roles like Solar Installers and Wind Turbine Technicians are in high demand, as are Project Finance Managers.",
};

export const EnergyGPT: React.FC = () => {
    const [messages, setMessages] = useState<{ text: string, sender: 'user' | 'ai' }[]>([
        { text: "Hello! I am your Bongi AI Guide. Ask me about courses, South African energy regulations, or green technology.", sender: 'ai' }
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!inputValue.trim()) return;

        const userMsg = inputValue;
        setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
        setInputValue("");
        setIsTyping(true);

        // Simulate AI thinking
        setTimeout(() => {
            let response = MOCK_RESPONSES['default'];
            const lowerInput = userMsg.toLowerCase();

            if (lowerInput.includes('solar') || lowerInput.includes('sun')) response = MOCK_RESPONSES['solar'];
            else if (lowerInput.includes('wind') || lowerInput.includes('turbine')) response = MOCK_RESPONSES['wind'];
            else if (lowerInput.includes('grid') || lowerInput.includes('load')) response = MOCK_RESPONSES['grid'];
            else if (lowerInput.includes('job') || lowerInput.includes('career') || lowerInput.includes('work')) response = MOCK_RESPONSES['career'];

            setMessages(prev => [...prev, { text: response, sender: 'ai' }]);
            setIsTyping(false);
        }, 1500);
    };

    return (
        <div className="flex flex-col h-[600px] bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            {/* Header */}
            <div className="bg-black p-6 flex items-center shadow-md border-b border-white/5">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 border border-primary/20">
                    <SparklesIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h2 className="text-white font-bold text-lg uppercase tracking-tight">Bongi AI Guide</h2>
                    <p className="text-[#D0A700] text-[10px] font-black uppercase tracking-[0.2em]">Knowledge Hub & Study Assistant</p>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm ${msg.sender === 'user'
                            ? 'bg-black text-white rounded-br-none'
                            : 'bg-white text-gray-700 border border-gray-100 rounded-bl-none'
                            }`}>
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-5 py-3 shadow-sm">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100"></div>
                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                    className="flex gap-4 relative"
                >
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Ask about courses, regulations, or technologies..."
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-6 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isTyping}
                        className="bg-black text-white p-3 rounded-full hover:bg-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-white/10"
                    >
                        <PaperAirplaneIcon className="h-5 w-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};
