import { useState, useRef, useEffect, useCallback } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaRobot } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { apiChatMessages } from '../../api/client';
import { getSocket } from '../../api/socket';
import './ChatBox.css';

const ROOM = 'global';

const ChatBox = () => {
  const { user, token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const loadHistory = useCallback(async () => {
    try {
      const data = await apiChatMessages(ROOM);
      if (data.success && data.messages?.length) {
        setMessages(
          data.messages.map((m) => ({
            id: m.id,
            text: m.message,
            sender: m.userId === user?.id ? 'user' : 'other',
            userName: m.userName,
            timestamp: new Date(m.timestamp),
          }))
        );
      }
    } catch {
      /* ignore */
    }
  }, [user?.id]);

  useEffect(() => {
    if (!isOpen || !token) return undefined;
    loadHistory();
    const socket = getSocket(token);
    socket.emit('chat:join', ROOM);
    const onMsg = (msg) => {
      setMessages((prev) => [
        ...prev,
        {
          id: msg.id,
          text: msg.message,
          sender: msg.userId === user?.id ? 'user' : 'other',
          userName: msg.userName,
          timestamp: new Date(msg.timestamp),
        },
      ]);
    };
    socket.on('chat:message', onMsg);
    return () => socket.off('chat:message', onMsg);
  }, [isOpen, token, user?.id, loadHistory]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !token) {
      if (!token) alert('Please log in to use chat.');
      return;
    }

    const socket = getSocket(token);
    socket.emit('chat:message', { message: inputValue, room: ROOM });
    setInputValue('');
  };

  return (
    <>
      {!isOpen && (
        <button type="button" className="chat-toggle-btn" onClick={() => setIsOpen(true)}>
          <FaComments className="chat-icon" />
          <span className="chat-badge">Community Chat</span>
        </button>
      )}

      {isOpen && (
        <div className="chat-container">
          <div className="chat-header">
            <div className="chat-header-content">
              <FaRobot className="bot-avatar" />
              <div>
                <h3>GreenQuest Chat</h3>
                <span className="chat-status">{user ? 'Connected' : 'Login to send'}</span>
              </div>
            </div>
            <button type="button" className="chat-close-btn" onClick={() => setIsOpen(false)}>
              <FaTimes />
            </button>
          </div>

          <div className="chat-messages">
            {messages.length === 0 && (
              <p style={{ padding: '1rem', color: '#64748b' }}>Say hello to other learners!</p>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}
              >
                {message.sender !== 'user' && <FaRobot className="message-avatar" />}
                <div className="message-content">
                  {message.sender !== 'user' && message.userName && (
                    <strong style={{ fontSize: '0.75rem' }}>{message.userName}</strong>
                  )}
                  <p>{message.text}</p>
                  <span className="message-time">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="chat-input-form">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={user ? 'Message the community...' : 'Log in to chat'}
              className="chat-input"
              disabled={!user}
            />
            <button type="submit" className="chat-send-btn" disabled={!inputValue.trim() || !user}>
              <FaPaperPlane />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBox;
