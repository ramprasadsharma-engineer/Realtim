import React, { useState } from 'react';
import styled from 'styled-components';
import { FiMessageCircle, FiUsers, FiPlus, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const SidebarContainer = styled.div`
  width: 300px;
  height: 100vh;
  background: #2c3e50;
  display: flex;
  flex-direction: column;
  color: white;
`;

const Header = styled.div`
  padding: 1rem;
  border-bottom: 1px solid #34495e;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Avatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #3498db;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
`;

const UserName = styled.span`
  font-weight: 500;
`;

const LogoutButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 5px;
  transition: background-color 0.3s;

  &:hover {
    background: #34495e;
  }
`;

const Tabs = styled.div`
  display: flex;
  border-bottom: 1px solid #34495e;
`;

const Tab = styled.button`
  flex: 1;
  padding: 1rem;
  background: ${props => props.active ? '#34495e' : 'transparent'};
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background-color 0.3s;

  &:hover {
    background: #34495e;
  }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const AddButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #3498db;
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  transition: background-color 0.3s;

  &:hover {
    background: #2980b9;
  }
`;

const Sidebar = ({ activeTab, onTabChange, children }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <SidebarContainer>
      <Header>
        <UserInfo>
          <Avatar>
            {user?.username?.charAt(0).toUpperCase()}
          </Avatar>
          <UserName>{user?.username}</UserName>
        </UserInfo>
        <LogoutButton onClick={handleLogout} title="Logout">
          <FiLogOut />
        </LogoutButton>
      </Header>
      
      <Tabs>
        <Tab 
          active={activeTab === 'chat'} 
          onClick={() => onTabChange('chat')}
        >
          <FiMessageCircle />
          Chat
        </Tab>
        <Tab 
          active={activeTab === 'contacts'} 
          onClick={() => onTabChange('contacts')}
        >
          <FiUsers />
          Contacts
        </Tab>
      </Tabs>

      <Content>
        {children}
      </Content>
    </SidebarContainer>
  );
};

export default Sidebar;
