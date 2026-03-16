import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, User } from '../types';
import { getChatbotResponse } from '../services/geminiService';
import { addChatMessage, onChatHistoryChanged } from '../services/databaseService';
import { ChatBubbleOvalLeftEllipsisIcon, XMarkIcon, PaperAirplaneIcon, SpeakerWaveIcon } from './icons';

interface ChatbotProps {
  user: User;
}

const Chatbot: React.FC<ChatbotProps> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState<ChatMessage | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [ziziVoice, setZiziVoice] = useState<SpeechSynthesisVoice | null>(null);

  const initialMessage: ChatMessage = {
    id: 'initial-message',
    role: 'model',
    text: "Hello there! I'm Zizi, your AI learning assistant. I'm here to help you on your journey. How can I assist you with your course today?",
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingResponse]);

  useEffect(() => {
    if (!user?.id || !isOpen) return;

    const unsubscribe = onChatHistoryChanged(user.id, (history) => {
        if (history.length === 0) {
            setMessages([initialMessage]);
        } else {
            setMessages(history);
        }
    });

    return () => unsubscribe();
  }, [user?.id, isOpen]);
  
  // Effect to load and select Zizi's voice for text-to-speech
  useEffect(() => {
    const getVoices = () => {
        const voices = speechSynthesis.getVoices();
        if (voices.length > 0) {
            let bestVoice = voices.find(voice => voice.name === 'Tessa') ||
                            voices.find(voice => voice.lang === 'en-ZA') ||
                            voices.find(voice => ['en-NG', 'en-KE', 'en-GH'].includes(voice.lang)) ||
                            voices.find(voice => voice.lang.startsWith('en') && voice.name.toLowerCase().includes('female'));
            setZiziVoice(bestVoice || null);
        }
    };
    getVoices();
    speechSynthesis.onvoiceschanged = getVoices;
    return () => {
        speechSynthesis.onvoiceschanged = null;
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }
    };
  }, []);

  // Effect to stop speech when the chat window is closed
  useEffect(() => {
    if (!isOpen && speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }
  }, [isOpen]);

  const handleSpeakMessage = (text: string) => {
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    if (ziziVoice) {
        utterance.voice = ziziVoice;
    } else {
        utterance.lang = 'en-ZA'; // Fallback language hint
    }
    speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;
    
    // Stop any ongoing speech before sending a new message
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }

    const userMessageText = input;
    setInput('');
    setIsLoading(true);

    let historyForApi = messages[0].id === 'initial-message' ? [] : [...messages];

    if (messages.length === 1 && messages[0].id === 'initial-message') {
        await addChatMessage(user.id, { role: 'model', text: initialMessage.text });
        historyForApi.push(initialMessage);
    }
    
    await addChatMessage(user.id, { role: 'user', text: userMessageText });

    const tempModelMessage: ChatMessage = { id: 'streaming-message', role: 'model', text: '' };
    setStreamingResponse(tempModelMessage);

    try {
        const stream = getChatbotResponse(historyForApi, userMessageText);
        let fullResponse = "";
        for await (const chunk of stream) {
            fullResponse += chunk;
            setStreamingResponse({ ...tempModelMessage, text: fullResponse });
        }
        await addChatMessage(user.id, { role: 'model', text: fullResponse });
    } catch (error) {
        console.error(error);
        await addChatMessage(user.id, { role: 'model', text: "Sorry, I encountered an error." });
    } finally {
        setIsLoading(false);
        setStreamingResponse(null);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-[#c59931] text-white p-4 rounded-full shadow-lg hover:bg-[#b4892a] focus:outline-none focus:ring-2 focus:ring-[#c59931] focus:ring-offset-2 transition-transform transform hover:scale-110"
        >
          {isOpen ? <XMarkIcon className="h-8 w-8" /> : <ChatBubbleOvalLeftEllipsisIcon className="h-8 w-8" />}
        </button>
      </div>
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[60vh] bg-white rounded-xl shadow-2xl flex flex-col z-40 border border-gray-200">
          <div className="p-4 bg-gray-100 border-b rounded-t-xl">
            <h3 className="text-lg font-semibold text-gray-800">Chat with Zizi</h3>
          </div>
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex my-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-lg max-w-xs ${msg.role === 'user' ? 'bg-[#c59931] text-white' : 'bg-gray-200 text-gray-800'}`}>
                   {msg.role === 'model' && msg.text ? (
                        <div className="flex items-start justify-between space-x-2">
                            <p className="text-sm break-words flex-1">{msg.text}</p>
                            <button onClick={() => handleSpeakMessage(msg.text)} className="text-gray-500 hover:text-gray-800 pt-0.5" aria-label="Read message aloud">
                                <SpeakerWaveIcon className="h-5 w-5" />
                            </button>
                        </div>
                    ) : (
                        <p className="text-sm">{msg.text}</p>
                    )}
                </div>
              </div>
            ))}
             {streamingResponse && (
                <div className="flex justify-start my-2">
                    <div className="p-3 rounded-lg max-w-xs bg-gray-200 text-gray-800">
                       {streamingResponse.text ? (
                            <p className="text-sm">{streamingResponse.text}</p>
                       ) : (
                           <div className="flex items-center space-x-1">
                               <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                               <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                               <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                           </div>
                       )}
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-4 border-t bg-white rounded-b-xl">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a question..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#c59931]"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading}
                className="p-3 bg-[#c59931] text-white rounded-full hover:bg-[#b4892a] disabled:bg-yellow-200 disabled:cursor-not-allowed"
              >
                <PaperAirplaneIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;