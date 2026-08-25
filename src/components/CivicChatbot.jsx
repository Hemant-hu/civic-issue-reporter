import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const CivicChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const isAdminMode = location.pathname.startsWith('/admin') || (user && user.role === 'admin');

  // Initial welcome message based on mode
  const getInitialMessage = () => {
    if (isAdminMode) {
      return {
        id: 1,
        sender: 'bot',
        text: `Hello Officer ${user?.username || 'Admin'}! 🏛️ I am your Municipal AI Assistant. I can help analyze civic issue trends, summarize pending complaints, and prioritize municipal dispatch. How can I assist you today?`,
      };
    }
    return {
      id: 1,
      sender: 'bot',
      text: "👋 Hi there! I'm your Civic AI Assistant. You can ask me how to report an issue, check resolution timelines, or get guidance on municipal services.",
    };
  };

  const [messages, setMessages] = useState([getInitialMessage()]);

  // Update initial message if route/mode changes and only 1 message exists
  useEffect(() => {
    setMessages([getInitialMessage()]);
  }, [isAdminMode]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const citizenPrompts = [
    "How do I report a pothole?",
    "What is the average resolution time?",
    "Can I upload videos as proof?",
    "Emergency municipal helplines",
  ];

  const adminPrompts = [
    "Summarize pending issues",
    "Which category has the highest reports?",
    "How do I mark an issue resolved?",
    "Generate priority action list",
  ];

  const activePrompts = isAdminMode ? adminPrompts : citizenPrompts;

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulated Smart Response Logic (Modular & Ready for Backend LLM API)
    setTimeout(() => {
      let botReply = "Thank you for reaching out! Our municipal platform is actively processing citizen reports in your locality.";
      const lower = query.toLowerCase();

      if (isAdminMode) {
        if (lower.includes('pending') || lower.includes('summarize')) {
          botReply = "📊 Current Summary: You have multiple active reports in the system. Road issues (potholes) and Streetlight outages comprise over 70% of open complaints. Wanadongri & Main St. sectors require immediate field inspection.";
        } else if (lower.includes('category') || lower.includes('highest')) {
          botReply = "🛣️ 'Roads' is currently the highest reported category with 55% of all complaints, followed by 'Streetlights' (25%) and 'Water Supply' (15%).";
        } else if (lower.includes('mark') || lower.includes('resolved')) {
          botReply = "✅ To resolve an issue, locate the record in your Admin Dashboard table, click the 'Actions' dropdown, and switch the status to 'Resolved'. The citizen's map marker will turn green instantly!";
        } else if (lower.includes('priority')) {
          botReply = "⚡ High Priority Dispatch: 1) Large Pothole on Main St. (Safety hazard), 2) Streetlight outage at Oak & Pine (Dark zone). Recommended team: Zone 4 Rapid Response Unit.";
        }
      } else {
        if (lower.includes('pothole') || lower.includes('report') || lower.includes('how do i')) {
          botReply = "📝 Reporting is super easy! Click 'Report a New Issue' in the navigation. You can use 'Live Location' to grab your GPS coords automatically, attach a photo or video proof, and submit in seconds!";
        } else if (lower.includes('resolution') || lower.includes('time') || lower.includes('how long')) {
          botReply = "⏱️ Typical resolution times: Streetlights (24-48 hours), Potholes and asphalt repair (3-5 business days), Water supply issues (12-24 hours). You can track status live on the map!";
        } else if (lower.includes('video') || lower.includes('upload') || lower.includes('photo')) {
          botReply = "📸 Yes! We support real photo (.jpg, .png) and video (.mp4, .webm) uploads up to 50MB directly from your phone or computer.";
        } else if (lower.includes('emergency') || lower.includes('helpline') || lower.includes('contact')) {
          botReply = "🚨 Emergency Civic Helplines:\n• Municipal Control Room: 1800-112-233\n• Road Maintenance Helpline: 1077\n• Water Board Emergency: 1916\n• Police / Fire / Ambulance: 112";
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: botReply,
        },
      ]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        className="chatbot-trigger-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Civic AI Assistant"
      >
        <span style={{ fontSize: '1.3rem' }}>{isAdminMode ? '🏛️' : '🤖'}</span>
        <span>{isOpen ? 'Close Assistant' : isAdminMode ? 'Admin AI Help' : 'Civic AI Help'}</span>
      </button>

      {/* Floating Chatbot Window */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-title">
              <span style={{ fontSize: '1.4rem' }}>{isAdminMode ? '🏛️' : '🤖'}</span>
              <div>
                <h4>{isAdminMode ? 'Municipal AI Assistant' : 'Civic AI Assistant'}</h4>
                <span className="chatbot-status-indicator">Online & Ready</span>
              </div>
            </div>
            <button
              className="chatbot-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close Chat"
            >
              ✕
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble ${msg.sender}`}>
                <p style={{ whiteSpace: 'pre-line' }}>{msg.text}</p>
              </div>
            ))}
            {isTyping && (
              <div className="chat-bubble bot">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="chat-quick-prompts">
            {activePrompts.map((prompt, idx) => (
              <button
                key={idx}
                className="quick-prompt-chip"
                onClick={() => handleSend(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <form
            className="chatbot-input-area"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              placeholder={isAdminMode ? 'Ask AI about complaints & stats...' : 'Ask about reporting, timelines, FAQs...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="chatbot-send-btn">
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default CivicChatbot;
