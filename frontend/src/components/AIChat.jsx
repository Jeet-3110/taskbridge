import { useState, useRef, useEffect } from 'react';
import { HiChatAlt2, HiX, HiPaperAirplane, HiSparkles } from 'react-icons/hi';
import API from '../api/axios';

const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [inputError, setInputError] = useState('');
  const [history, setHistory] = useState([
    { role: 'assistant', content: 'Hi! I\'m your TaskBridge Assistant. How can I help you find the right professional today?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    if (!message.trim()) {
      setInputError('Enter a message before sending.');
      return;
    }
    setInputError('');

    const userMessage = { role: 'user', content: message };
    setHistory(prev => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await API.post('/ai/chat', {
        messages: history.concat(userMessage).slice(-30)
      });

      if (response.data.success) {
        setHistory(prev => [...prev, response.data.data]);
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Chat Error:', error);
      setHistory(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again later.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Bubble */}
      <div className="ai-chat-bubble" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <HiX /> : <HiChatAlt2 />}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="ai-chat-window glass-strong">
          <div className="ai-chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '8px', 
                background: 'rgba(255,255,255,0.2)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                <HiSparkles style={{ fontSize: '1.2rem' }} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>AI Assistant</h4>
                <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>Powered by Groq</span>
              </div>
            </div>
          </div>

          <div className="ai-chat-messages">
            {history.map((msg, i) => (
              <div key={i} className={`message-bubble ${msg.role === 'assistant' ? 'message-ai' : 'message-user'}`}>
                {msg.content}
              </div>
            ))}
            {isLoading && (
              <div className="message-bubble message-ai">
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {inputError && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.8rem', margin: '0.5rem 1rem' }}>{inputError}</p>}
          <form className="ai-chat-input-container" onSubmit={handleSendMessage}>
            <input
              type="text"
              className="ai-chat-input"
              placeholder="Ask me anything..."
              value={message}
              onChange={(e) => { setMessage(e.target.value); setInputError(''); }}
              maxLength={4000}
              required
              disabled={isLoading}
            />
            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '42px', height: '42px', padding: 0, borderRadius: '12px', justifyContent: 'center' }}
              disabled={isLoading}
            >
              <HiPaperAirplane style={{ transform: 'rotate(90deg)' }} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AIChat;
