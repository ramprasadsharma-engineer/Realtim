import React, { useState } from 'react';
import styled from 'styled-components';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Sidebar from './components/Layout/Sidebar';
import ChatList from './components/Chat/ChatList';
import ChatWindow from './components/Chat/ChatWindow';
import ContactList from './components/Contacts/ContactList';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background: #f0f2f5;
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
`;

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [activeTab, setActiveTab] = useState('chat');
  const [selectedChat, setSelectedChat] = useState(null);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.2rem',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        {authMode === 'login' ? (
          <Login onToggleMode={() => setAuthMode('register')} />
        ) : (
          <Register onToggleMode={() => setAuthMode('login')} />
        )}
        <Toaster position="top-right" />
      </>
    );
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'chat') {
      setSelectedChat(null);
    }
  };

  const handleChatSelect = (chat) => {
    console.log('Chat selected:', chat);
    setSelectedChat(chat);
    setActiveTab('chat');
  };

  const renderSidebarContent = () => {
    switch (activeTab) {
      case 'chat':
        return (
          <ChatList
            onChatSelect={handleChatSelect}
            selectedChatId={selectedChat?.id}
          />
        );
      case 'contacts':
        return (
          <ContactList
            onStartChat={handleChatSelect}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppContainer>
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
      >
        {renderSidebarContent()}
      </Sidebar>
      
      <MainContent>
        <ChatWindow selectedChat={selectedChat} />
      </MainContent>
      
      <Toaster position="top-right" />
    </AppContainer>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppContent />
      </SocketProvider>
    </AuthProvider>
  );
};

export default App;
