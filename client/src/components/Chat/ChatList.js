import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { FiMessageCircle, FiClock } from 'react-icons/fi';

const ChatListContainer = styled.div`
  padding: 1rem;
`;

const ChatItem = styled.div`
  display: flex;
  align-items: center;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
  background: ${props => props.active ? '#34495e' : 'transparent'};

  &:hover {
    background: #34495e;
  }
`;

const ChatAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #3498db;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
  margin-right: 0.75rem;
  flex-shrink: 0;
`;

const ChatInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ChatName = styled.div`
  font-weight: 500;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const LastMessage = styled.div`
  font-size: 0.9rem;
  color: #bdc3c7;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const MessageTime = styled.div`
  font-size: 0.8rem;
  color: #95a5a6;
  margin-left: auto;
  flex-shrink: 0;
`;

const UnreadBadge = styled.div`
  background: #e74c3c;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
  margin-left: 0.5rem;
  flex-shrink: 0;
`;

const EmptyState = styled.div`
  text-align: center;
  color: #95a5a6;
  padding: 2rem;
`;

const LoadingState = styled.div`
  text-align: center;
  color: #95a5a6;
  padding: 2rem;
`;

const ChatList = ({ onChatSelect, selectedChatId }) => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const response = await axios.get('/api/chats');
      setChats(response.data.chats);
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <ChatListContainer>
        <LoadingState>Loading chats...</LoadingState>
      </ChatListContainer>
    );
  }

  if (chats.length === 0) {
    return (
      <ChatListContainer>
        <EmptyState>
          <FiMessageCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <div>No chats yet</div>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Start a conversation with your contacts
          </div>
        </EmptyState>
      </ChatListContainer>
    );
  }

  return (
    <ChatListContainer>
      {chats.map((chat) => (
        <ChatItem
          key={chat.id}
          active={selectedChatId === chat.id}
          onClick={() => onChatSelect(chat)}
        >
          <ChatAvatar>
            {chat.name?.charAt(0).toUpperCase() || 'C'}
          </ChatAvatar>
          <ChatInfo>
            <ChatName>{chat.name || 'Unknown Chat'}</ChatName>
            <LastMessage>
              {chat.last_message ? (
                <>
                  {chat.last_message}
                  <FiClock size={12} />
                </>
              ) : (
                'No messages yet'
              )}
            </LastMessage>
          </ChatInfo>
          <MessageTime>
            {formatTime(chat.last_message_time)}
          </MessageTime>
          {chat.unread_count > 0 && (
            <UnreadBadge>
              {chat.unread_count}
            </UnreadBadge>
          )}
        </ChatItem>
      ))}
    </ChatListContainer>
  );
};

export default ChatList;
