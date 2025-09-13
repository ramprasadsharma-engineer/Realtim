import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FiSend, FiSmile } from 'react-icons/fi';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f9fa;
`;

const ChatHeader = styled.div`
  background: white;
  padding: 1rem;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ChatAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #3498db;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
`;

const ChatInfo = styled.div`
  flex: 1;
`;

const ChatName = styled.div`
  font-weight: 500;
  color: #333;
`;

const ChatStatus = styled.div`
  font-size: 0.9rem;
  color: #666;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Message = styled.div`
  display: flex;
  justify-content: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
  margin-bottom: 0.5rem;
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 0.75rem 1rem;
  border-radius: 18px;
  background: ${props => props.isOwn ? '#007bff' : 'white'};
  color: ${props => props.isOwn ? 'white' : '#333'};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  word-wrap: break-word;
`;

const MessageTime = styled.div`
  font-size: 0.8rem;
  color: ${props => props.isOwn ? 'rgba(255, 255, 255, 0.7)' : '#666'};
  margin-top: 0.25rem;
`;

const MessageInput = styled.div`
  background: white;
  padding: 1rem;
  border-top: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Input = styled.input`
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #e1e5e9;
  border-radius: 20px;
  outline: none;
  font-size: 1rem;

  &:focus {
    border-color: #007bff;
  }
`;

const SendButton = styled.button`
  background: #007bff;
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;

  &:hover {
    background: #0056b3;
  }

  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 1.1rem;
`;

const TypingIndicator = styled.div`
  color: #666;
  font-style: italic;
  font-size: 0.9rem;
  padding: 0.5rem 1rem;
`;

const ChatWindow = ({ selectedChat }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const { sendMessage, startTyping, stopTyping, socket } = useSocket();
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages();
    }
  }, [selectedChat]);

  useEffect(() => {
    if (socket) {
      socket.on('new_message', (data) => {
        console.log('Received new_message:', data);
        console.log('Current selectedChat ID:', selectedChat?.id);
        console.log('Message chat ID:', data.chatId);
        if (data.chatId === selectedChat?.id) {
          setMessages(prev => {
            // Replace temp message if exists
            const tempIndex = prev.findIndex(m => m.isTemp && m.content === data.message.content && m.sender_id === data.message.sender_id);
            if (tempIndex !== -1) {
              const newMessages = [...prev];
              newMessages[tempIndex] = data.message;
              return newMessages;
            }
            // Avoid duplicates
            const exists = prev.find(m => m.id === data.message.id);
            if (!exists) {
              return [...prev, data.message];
            }
            return prev;
          });
        }
      });

      socket.on('message_sent', (data) => {
        console.log('Message sent confirmation:', data);
        // Optionally update the message if needed
      });

      socket.on('message_error', (data) => {
        console.error('Message send error:', data);
        alert('Failed to send message: ' + data.error);
      });

      socket.on('user_typing', (data) => {
        if (data.chatId === selectedChat?.id) {
          setTypingUsers(prev => {
            if (!prev.find(u => u.userId === data.userId)) {
              return [...prev, { userId: data.userId, username: data.username }];
            }
            return prev;
          });
        }
      });

      socket.on('user_stopped_typing', (data) => {
        if (data.chatId === selectedChat?.id) {
          setTypingUsers(prev => prev.filter(u => u.userId !== data.userId));
        }
      });

      return () => {
        socket.off('new_message');
        socket.off('message_sent');
        socket.off('message_error');
        socket.off('user_typing');
        socket.off('user_stopped_typing');
      };
    }
  }, [socket, selectedChat]);

  const fetchMessages = async () => {
    if (!selectedChat) return;

    setLoading(true);
    try {
      console.log('Fetching messages for chat:', selectedChat.id);
      const response = await axios.get(`/api/messages/${selectedChat.id}`);
      console.log('Messages response:', response.data);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      // Show error message to user
      alert('Failed to load messages: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    const messageContent = newMessage.trim();
    const tempMessage = {
      id: `temp-${Date.now()}`,
      content: messageContent,
      sender_id: user?.id,
      created_at: new Date().toISOString(),
      sender_username: user?.username,
      isTemp: true
    };

    console.log('Sending message:', messageContent, 'to chat:', selectedChat.id);
    console.log('Socket connected:', socket?.connected);

    // Optimistically add the message
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');

    sendMessage(selectedChat.id, messageContent);
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    if (selectedChat) {
      if (e.target.value.trim()) {
        startTyping(selectedChat.id);
      } else {
        stopTyping(selectedChat.id);
      }
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!selectedChat) {
    return (
      <ChatContainer>
        <EmptyState>
          Select a chat to start messaging
        </EmptyState>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <ChatAvatar>
          {selectedChat.name?.charAt(0).toUpperCase() || 'C'}
        </ChatAvatar>
        <ChatInfo>
          <ChatName>{selectedChat.name || 'Unknown Chat'}</ChatName>
          <ChatStatus>Online</ChatStatus>
        </ChatInfo>
      </ChatHeader>

      <MessagesContainer>
        {loading ? (
          <div>Loading messages...</div>
        ) : (
          <>
            {messages.map((message) => (
              <Message key={message.id} isOwn={message.sender_id === user?.id}>
                <MessageBubble isOwn={message.sender_id === user?.id}>
                  {message.content}
                  <MessageTime isOwn={message.sender_id === user?.id}>
                    {formatTime(message.created_at)}
                  </MessageTime>
                </MessageBubble>
              </Message>
            ))}
            {typingUsers.length > 0 && (
              <TypingIndicator>
                {typingUsers.map(u => u.username).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
              </TypingIndicator>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </MessagesContainer>

      <MessageInput>
        <form onSubmit={handleSendMessage} style={{ display: 'flex', width: '100%', gap: '0.5rem' }}>
          <Input
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            placeholder="Type a message..."
            disabled={!selectedChat}
          />
          <SendButton type="submit" disabled={!newMessage.trim() || !selectedChat}>
            <FiSend />
          </SendButton>
        </form>
      </MessageInput>
    </ChatContainer>
  );
};

export default ChatWindow;
