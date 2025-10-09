"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import SpeechToText from '../components/SpeechToText';

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [chats, setChats] = useState([]);
  const [selectedModel, setSelectedModel] = useState('gemini-1.5-pro');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
  }, [router]);

  const loadChats = useCallback(async () => {
    if (!user) return;
    try {
      const response = await fetch(`/api/chat?userId=${user.id}`);
      const data = await response.json();
      if (data.success) {
        setChats(data.chats);
      }
    } catch (error) {
      console.error('Error loading chats:', error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user, loadChats]);

  const loadChatMessages = async (selectedChatId) => {
    try {
      const response = await fetch(`/api/chat?userId=${user.id}&chatId=${selectedChatId}`);
      const data = await response.json();
      if (data.success) {
        setMessages(data.messages);
        setChatId(selectedChatId);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setChatId(null);
  };

  const deleteChat = async (chatIdToDelete, e) => {
    e.stopPropagation(); // Prevent chat from being selected when clicking delete
    
    if (!confirm('Delete this conversation?')) return;
    
    try {
      const response = await fetch(`/api/chat?chatId=${chatIdToDelete}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (data.success) {
        // If we deleted the current chat, clear messages
        if (chatId === chatIdToDelete) {
          setMessages([]);
          setChatId(null);
        }
        // Reload chat list
        loadChats();
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
      alert('Failed to delete conversation');
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading || !user) return;

    const userMessage = { 
      role: 'user', 
      content: input, 
      timestamp: new Date().toISOString() 
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          message: input,
          chatId: chatId,
          model: selectedModel
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        const aiMessage = {
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, aiMessage]);
        
        // Update chatId if it's a new chat
        if (!chatId) {
          setChatId(data.chatId);
          loadChats(); // Refresh chat list
        }
      } else {
        console.error('Chat error:', data.error);
        // Show error to user
        const errorMessage = {
          role: 'assistant',
          content: `⚠️ Error: ${data.error}. Please check your API configuration.`,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      // Show error to user
      const errorMessage = {
        role: 'assistant',
        content: `⚠️ Connection error: ${error.message}. Please check your server configuration and ensure the API is running.`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const aiModels = [
    { id: 'gemini-1.5-pro', name: "Gemini Pro", icon: "⚡", color: "from-orange-500 to-yellow-500", desc: "Advanced reasoning" },
    { id: 'gpt-4', name: "GPT-4", icon: "🔮", color: "from-purple-500 to-pink-500", desc: "Most capable" },
    { id: 'claude', name: "Claude", icon: "🎯", color: "from-blue-500 to-cyan-500", desc: "Thoughtful AI" },
    { id: 'llama', name: "LLaMA", icon: "🚀", color: "from-green-500 to-emerald-500", desc: "Open source" }
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p>Loading AI Chat Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white pt-16 overflow-hidden">
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 max-w-[1800px] mx-auto px-4 py-6 h-screen flex gap-4">
        {/* Sidebar - Chat History */}
        <div className={`${sidebarOpen ? 'w-80' : 'w-16'} transition-all duration-300 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 flex flex-col shadow-2xl`}>
          
          {/* Sidebar Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mb-4 w-full flex items-center justify-center p-2 bg-white/10 hover:bg-white/20 rounded-2xl transition-all duration-300"
          >
            <span className="text-xl">{sidebarOpen ? '←' : '→'}</span>
          </button>

          {sidebarOpen && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Conversations
                </h2>
                <button
                  onClick={startNewChat}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl hover:scale-105 transition-all duration-300 text-sm font-medium shadow-lg shadow-purple-500/30"
                >
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  New
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin">
                {chats.length === 0 ? (
                  <div className="text-center text-gray-500 mt-8">
                    <svg className="w-16 h-16 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-sm">No conversations yet</p>
                  </div>
                ) : (
                  chats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => loadChatMessages(chat.id)}
                      className={`w-full text-left p-4 rounded-2xl cursor-pointer transition-all duration-300 group relative ${
                        chatId === chat.id 
                          ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/50 shadow-lg' 
                          : 'bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/20'
                      }`}
                    >
                      {/* Delete Button */}
                      <button
                        onClick={(e) => deleteChat(chat.id, e)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center"
                        title="Delete conversation"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>

                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center flex-shrink-0">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate mb-1">
                            {chat.title || 'New Conversation'}
                          </div>
                          <div className="text-xs text-gray-400 flex items-center gap-2">
                            <span>{chat.messageCount} msgs</span>
                            <span>•</span>
                            <span className="truncate">
                              {new Date(chat.updatedAt || Date.now()).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* User Profile Section */}
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-lg font-bold">
                    {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">
                      {user.name || 'User'}
                    </div>
                    <div className="text-xs text-gray-400 truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Chat Header with Model Selector */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  AI Chat Studio
                </h1>
                <p className="text-gray-400 text-sm flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  <span>Powered by cutting-edge AI models</span>
                </p>
              </div>
              
              {/* Stats */}
              <div className="flex gap-6 text-sm">
                <div className="text-center">
                  <div className="text-purple-400 font-bold text-lg">{messages.length}</div>
                  <div className="text-gray-500 text-xs">Messages</div>
                </div>
                <div className="text-center">
                  <div className="text-blue-400 font-bold text-lg">{chats.length}</div>
                  <div className="text-gray-500 text-xs">Chats</div>
                </div>
              </div>
            </div>

            {/* Model Selector */}
            <div className="flex gap-2 flex-wrap">
              {aiModels.map((model) => (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`px-4 py-3 rounded-2xl backdrop-blur-md border transition-all duration-300 group ${
                    selectedModel === model.id
                      ? `bg-gradient-to-r ${model.color} border-white/30 shadow-lg scale-105`
                      : 'bg-white/5 border-white/10 hover:border-white/30 hover:scale-105'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{model.icon}</span>
                    <div className="text-left">
                      <div className="text-sm font-medium">{model.name}</div>
                      <div className="text-xs opacity-70">{model.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 overflow-y-auto shadow-2xl scrollbar-thin">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center max-w-3xl">
                  <div className="mb-6">
                    <svg className="w-24 h-24 mx-auto animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Welcome to AI Chat Studio
                  </h3>
                  <p className="text-gray-500 mb-8">Start a conversation with advanced AI to unlock limitless possibilities</p>
                  
                  <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                    {[
                      { id: 'quantum', text: "Explain quantum computing in simple terms", icon: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>, gradient: "from-purple-500 to-blue-500" },
                      { id: 'story', text: "Write a creative story about AI", icon: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>, gradient: "from-pink-500 to-orange-500" },
                      { id: 'marketing', text: "Help me plan a marketing strategy", icon: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>, gradient: "from-green-500 to-cyan-500" },
                      { id: 'code', text: "Generate Python code for data analysis", icon: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>, gradient: "from-yellow-500 to-red-500" }
                    ].map((prompt) => (
                      <button
                        key={prompt.id}
                        onClick={() => setInput(prompt.text)}
                        className={`p-5 bg-gradient-to-br ${prompt.gradient} bg-opacity-10 backdrop-blur-md border border-white/10 rounded-2xl hover:scale-105 transition-all duration-300 text-left group shadow-lg`}
                      >
                        <div className="mb-2">{prompt.icon}</div>
                        <div className="text-sm text-white/80 group-hover:text-white transition-colors">
                          {prompt.text}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <div
                    key={`${message.id || Date.now()}-${index}-${message.content.slice(0, 10)}`}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                  >
                    <div className={`max-w-[75%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                      <div
                        className={`relative px-6 py-4 rounded-3xl ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                            : 'bg-white/10 backdrop-blur-md border border-white/20 text-white'
                        }`}
                      >
                        {/* Avatar */}
                        <div className={`absolute -top-3 ${message.role === 'user' ? '-right-3' : '-left-3'} w-12 h-12 rounded-full flex items-center justify-center shadow-xl ${
                          message.role === 'user'
                            ? 'bg-gradient-to-br from-orange-400 to-pink-500 text-lg font-bold'
                            : 'bg-gradient-to-br from-blue-400 to-purple-500'
                        }`}>
                          {message.role === 'user' 
                            ? (user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U')
                            : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                          }
                        </div>

                        <div className="pt-2">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                          <div className={`flex items-center gap-3 text-xs mt-3 ${message.role === 'user' ? 'text-white/70' : 'text-gray-400'}`}>
                            <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {loading && (
                  <div className="flex justify-start animate-fadeIn">
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                          <svg className="w-6 h-6 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </div>
                        <div className="flex gap-2">
                          <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce"></div>
                          <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          <div className="w-2.5 h-2.5 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mt-4 shadow-2xl">
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
              
              {/* Message Input */}
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message here or click mic to speak... (Press Enter to send, Shift+Enter for new line)"
                    className="w-full px-6 py-4 pr-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-gray-400 resize-none focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 transition-all duration-300 scrollbar-thin"
                    rows={3}
                    disabled={loading}
                    maxLength={2000}
                  />
                  {/* Speech-to-Text Button */}
                  <div className="absolute bottom-3 right-3">
                    <SpeechToText
                      onTranscript={(text) => setInput(prev => prev + (prev ? ' ' : '') + text)}
                    />
                  </div>
                </div>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className={`px-8 py-4 rounded-2xl font-medium transition-all duration-300 flex items-center gap-2 ${
                    input.trim() && !loading
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-500/30 hover:scale-105'
                      : 'bg-white/5 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Sending</span>
                    </>
                  ) : (
                    <>
                      <span>Send</span>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </>
                  )}
                </button>
              </div>

              {/* Quick Prompts */}
              <div className="mt-4 flex gap-2 flex-wrap">
                {['Explain this concept', 'Write code for...', 'Summarize', 'Translate'].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setInput(prompt)}
                    className="px-4 py-2 text-xs bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-gray-300 hover:bg-white/10 hover:border-white/30 transition-all duration-300 hover:scale-105"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Custom Animations & Scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}} />
    </div>
  );
}
