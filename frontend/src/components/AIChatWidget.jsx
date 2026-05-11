import React, { useState, useRef, useEffect } from 'react';
import { FaRobot, FaPaperPlane, FaImage, FaTimes } from 'react-icons/fa';
import { chatWithAI } from '../services/api';

const ShimmerLoader = () => (
    <div className="flex w-full items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
            <FaRobot className="text-xs text-primary-600" />
        </div>
        <div className="p-3 rounded-2xl bg-white border border-gray-100 rounded-tl-none shadow-sm w-32">
            <div className="h-2 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-2 bg-gray-200 rounded animate-pulse w-2/3"></div>
        </div>
    </div>
);

const AIChatWidget = () => {
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! How can I help you today?", sender: 'bot' }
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

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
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
        if (e) e.preventDefault();
        if (!inputText.trim() && !selectedImage) return;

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
        setIsLoading(true);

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
            const errorResponse = {
                id: Date.now() + 1,
                text: "Sorry, I'm having trouble connecting right now.",
                sender: 'bot'
            };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[500px] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center space-x-3">
                    <div className="bg-primary-600 p-2 rounded-xl shadow-md">
                        <FaRobot className="text-white text-sm" />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm text-gray-900 leading-tight">AgroBot AI</h3>
                        <div className="flex items-center">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                            <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider">Online</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto bg-gray-50/30 p-4 space-y-4 custom-scrollbar">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex max-w-[90%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] ${msg.sender === 'user'
                                ? 'bg-primary-600 text-white'
                                : 'bg-white border border-gray-200 text-primary-600'
                                }`}>
                                {msg.sender === 'user' ? 'ME' : <FaRobot />}
                            </div>
                            <div
                                className={`p-3 rounded-2xl text-sm leading-snug shadow-sm ${msg.sender === 'user'
                                    ? 'bg-primary-600 text-white rounded-tr-none'
                                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                    }`}
                            >
                                {msg.image && (
                                    <img
                                        src={msg.image}
                                        alt="Uploaded"
                                        className="max-w-full h-auto mb-2 rounded-lg border border-white/20"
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

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-50">
                <form onSubmit={handleSendMessage} className="relative bg-gray-50 border border-gray-200 rounded-2xl transition-all duration-300 focus-within:ring-2 focus-within:ring-primary-500/50">
                    {imagePreview && (
                        <div className="p-2 border-b border-gray-100 flex items-start">
                            <div className="relative group">
                                <img src={imagePreview} alt="Preview" className="h-12 w-12 object-cover rounded-lg border border-gray-200" />
                                <button
                                    type="button"
                                    onClick={clearImage}
                                    className="absolute -top-1.5 -right-1.5 bg-white text-red-500 rounded-full p-0.5 shadow-sm border border-gray-100"
                                >
                                    <FaTimes size={10} />
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center p-1.5 pl-3">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition"
                        >
                            <FaImage />
                        </button>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                        />

                        <input
                            type="text"
                            placeholder="Ask AgroBot..."
                            className="w-full py-2 bg-transparent border-none focus:ring-0 text-sm text-gray-800 placeholder-gray-400 font-medium"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                        />

                        <button
                            type="submit"
                            className={`p-2 rounded-xl transition ml-1 ${!inputText.trim() && !selectedImage
                                ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                                : 'bg-primary-600 text-white hover:bg-primary-700 shadow-sm'
                                }`}
                            disabled={!inputText.trim() && !selectedImage && !isLoading}
                        >
                            <FaPaperPlane size={14} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AIChatWidget;
