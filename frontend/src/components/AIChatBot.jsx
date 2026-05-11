import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaTimes, FaPaperPlane, FaImage } from 'react-icons/fa';
import { chatWithAI } from '../services/api';
import { useChat } from '../context/ChatContext';

// Helper Component for Shimmer Effect
const ShimmerLoader = () => (
    <div className="flex w-full items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
            <FaRobot className="text-sm text-primary-600" />
        </div>
        <div className="p-4 rounded-2xl bg-white border border-gray-100 rounded-tl-none shadow-sm w-32">
            <div className="h-2 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-2 bg-gray-200 rounded animate-pulse w-2/3"></div>
        </div>
    </div>
);

const AIChatBot = () => {
    const { isOpen, openChat, closeChat } = useChat();
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm AgroBot. How can I assist you with your farming needs today?", sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Auto-scroll when messages change or loading state changes
    React.useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result); // Base64 string
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim() && !selectedImage) return;

        // Add user message
        const newMessage = {
            id: Date.now(),
            text: inputText,
            image: selectedImage,
            sender: 'user'
        };
        setMessages(prev => [...prev, newMessage]);

        const currentInputText = inputText;
        const currentImage = selectedImage;

        setInputText('');
        clearImage();
        setIsLoading(true); // Start loading

        // Call backend API
        try {
            const { data } = await chatWithAI(currentInputText, currentImage);
            const botResponse = {
                id: Date.now() + 1,
                text: data.reply,
                sender: 'bot'
            };
            setMessages(prev => [...prev, botResponse]);
        } catch (error) {
            console.error("Chat Error", error);
            const errorMessage = error.response?.data?.error || error.message || "Connection failed";
            const errorResponse = {
                id: Date.now() + 1,
                text: `Error: ${errorMessage}. (Check console for details)`,
                sender: 'bot'
            };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsLoading(false); // Stop loading
        }
    };

    return (
        <>
            {/* Floating Icon */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={openChat}
                className="fixed bottom-6 right-6 z-50 bg-primary-600 text-white p-4 rounded-full shadow-2xl border-4 border-white flex items-center justify-center hover:bg-primary-700 transition duration-300"
            >
                <FaRobot className="text-2xl" />
            </motion.button>

            {/* Full Screen Chat Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-white z-[70] flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-white border-b border-gray-100 p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
                            <div className="flex items-center space-x-3 max-w-4xl mx-auto w-full px-4">
                                <div className="bg-primary-600 p-2 rounded-xl shadow-lg">
                                    <FaRobot className="text-white text-xl" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl text-black">AgroBot AI</h3>
                                    <p className="text-xs text-green-600 font-medium flex items-center bg-green-50 px-2 py-0.5 rounded-full w-fit">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                                        Llama-4-Maverick-17B
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={closeChat}
                                className="absolute right-6 top-6 p-2 hover:bg-gray-100 rounded-full transition text-gray-500 hover:text-gray-800"
                            >
                                <FaTimes className="text-xl" />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-grow overflow-y-auto bg-gray-50/50">
                            <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`group flex max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.sender === 'user'
                                                ? 'bg-primary-600 text-white shadow-md'
                                                : 'bg-white border border-gray-200 text-primary-600'
                                                }`}>
                                                {msg.sender === 'user' ? <div className="w-2 h-2 bg-white rounded-full" /> : <FaRobot className="text-sm" />}
                                            </div>

                                            <div
                                                className={`p-4 rounded-2xl text-base leading-relaxed shadow-sm ${msg.sender === 'user'
                                                    ? 'bg-primary-600 text-white rounded-tr-none'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                                    }`}
                                            >
                                                {msg.image && (
                                                    <img
                                                        src={msg.image}
                                                        alt="Uploaded"
                                                        className="max-w-sm w-full h-auto mb-3 rounded-lg border border-white/20 shadow-inner"
                                                    />
                                                )}
                                                {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {isLoading && <ShimmerLoader />}
                                <div ref={messagesEndRef} />
                            </div>
                        </div>

                        {/* Input Area */}
                        <div className="bg-white border-t border-gray-100 p-6">
                            <div className="max-w-3xl mx-auto w-full">
                                <form onSubmit={handleSendMessage} className="relative bg-gray-50 border border-gray-200 rounded-2xl shadow-sm focus-within:ring-2 focus-within:ring-primary-500/50 focus-within:border-primary-500 transition-all duration-300">
                                    {imagePreview && (
                                        <div className="p-3 border-b border-gray-100 flex items-start">
                                            <div className="relative group">
                                                <img src={imagePreview} alt="Preview" className="h-20 w-20 object-cover rounded-xl border border-gray-200 shadow-sm" />
                                                <button
                                                    type="button"
                                                    onClick={clearImage}
                                                    className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full p-1 shadow-md border border-gray-100 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
                                                >
                                                    <FaTimes size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-end p-2 pl-4">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current.click()}
                                            className="p-2.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition mr-2 mb-1"
                                            title="Upload Image"
                                        >
                                            <FaImage className="text-lg" />
                                        </button>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            ref={fileInputRef}
                                            onChange={handleImageUpload}
                                        />

                                        <textarea
                                            placeholder="Message AgroBot..."
                                            className="w-full py-3 bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-400 font-medium resize-none max-h-48 custom-scrollbar"
                                            rows="1"
                                            value={inputText}
                                            onChange={(e) => {
                                                setInputText(e.target.value);
                                                e.target.style.height = 'auto';
                                                e.target.style.height = e.target.scrollHeight + 'px';
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage(e);
                                                }
                                            }}
                                        />

                                        <button
                                            type="submit"
                                            className={`p-2.5 rounded-xl transition mb-1 ml-2 ${!inputText.trim() && !selectedImage
                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'bg-primary-600 text-white hover:bg-primary-700 shadow-md transform hover:scale-105 active:scale-95'
                                                }`}
                                            disabled={!inputText.trim() && !selectedImage && !isLoading}
                                        >
                                            <FaPaperPlane className="text-lg" />
                                        </button>
                                    </div>
                                </form>
                                <div className="text-center mt-3">
                                    <p className="text-xs text-gray-400 font-medium">
                                        AgroBot can make mistakes. Consider checking important information.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AIChatBot;
