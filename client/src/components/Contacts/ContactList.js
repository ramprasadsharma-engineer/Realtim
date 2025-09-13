import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { FiUserPlus, FiSearch, FiUser, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ContactListContainer = styled.div`
  padding: 1rem;
`;

const SearchContainer = styled.div`
  position: relative;
  margin-bottom: 1rem;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #e1e5e9;
  border-radius: 20px;
  outline: none;
  font-size: 1rem;

  &:focus {
    border-color: #3498db;
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #95a5a6;
`;

const AddContactButton = styled.button`
  width: 100%;
  padding: 0.75rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  transition: background-color 0.3s;

  &:hover {
    background: #2980b9;
  }
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background: #34495e;
  }
`;

const ContactAvatar = styled.div`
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
  position: relative;
`;

const OnlineIndicator = styled.div`
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #2ecc71;
  border: 2px solid #2c3e50;
  border-radius: 50%;
`;

const ContactInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const ContactName = styled.div`
  font-weight: 500;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ContactStatus = styled.div`
  font-size: 0.9rem;
  color: #bdc3c7;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: #3498db;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 5px;
  transition: background-color 0.3s;

  &:hover {
    background: #34495e;
  }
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

const ContactList = ({ onStartChat }) => {
  const [contacts, setContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await axios.get('/api/contacts');
      setContacts(response.data.contacts);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async () => {
    const username = prompt('Enter username or email to add as contact:');
    if (!username) return;

    try {
      const response = await axios.post('/api/contacts', { contactId: username });
      toast.success('Contact added successfully');
      fetchContacts();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to add contact';
      toast.error(errorMessage);
    }
  };

  const handleRemoveContact = async (contactId) => {
    if (!window.confirm('Are you sure you want to remove this contact?')) return;

    try {
      await axios.delete(`/api/contacts/${contactId}`);
      toast.success('Contact removed successfully');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to remove contact');
    }
  };

  const handleStartChat = async (contact) => {
    console.log('Starting chat with contact:', contact);
    try {
      const response = await axios.post('/api/chats', { contactId: contact.id });
      console.log('Chat created successfully:', response.data);
      onStartChat(response.data.chat);
      toast.success('Chat started');
    } catch (error) {
      console.log('Error creating chat:', error.response?.data);
      const errorMessage = error.response?.data?.message || 'Failed to start chat';
      if (errorMessage.includes('already exists')) {
        // Chat already exists, get the existing chat ID and open it
        const existingChatId = error.response?.data?.chatId;
        console.log('Existing chat ID:', existingChatId);
        if (existingChatId) {
          // Create a chat object with the existing chat ID and contact info
          const existingChat = {
            id: existingChatId,
            name: contact.username,
            type: 'direct',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            last_message: null,
            last_message_time: null,
            unread_count: 0
          };
          console.log('Opening existing chat:', existingChat);
          onStartChat(existingChat);
          toast('Opening existing chat');
        } else {
          toast.error('Chat exists but could not be opened');
        }
      } else {
        toast.error(errorMessage);
      }
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <ContactListContainer>
        <LoadingState>Loading contacts...</LoadingState>
      </ContactListContainer>
    );
  }

  if (contacts.length === 0) {
    return (
      <ContactListContainer>
        <AddContactButton onClick={handleAddContact}>
          <FiUserPlus />
          Add Contact
        </AddContactButton>
        <EmptyState>
          <FiUser size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <div>No contacts yet</div>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Add contacts to start messaging
          </div>
        </EmptyState>
      </ContactListContainer>
    );
  }

  return (
    <ContactListContainer>
      <SearchContainer>
        <SearchIcon>
          <FiSearch />
        </SearchIcon>
        <SearchInput
          type="text"
          placeholder="Search contacts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </SearchContainer>

      <AddContactButton onClick={handleAddContact}>
        <FiUserPlus />
        Add Contact
      </AddContactButton>

      {filteredContacts.map((contact) => (
        <ContactItem key={contact.id}>
          <ContactAvatar>
            {contact.username.charAt(0).toUpperCase()}
            {contact.status === 'online' && <OnlineIndicator />}
          </ContactAvatar>
          <ContactInfo>
            <ContactName>{contact.username}</ContactName>
            <ContactStatus>
              {contact.status === 'online' ? 'Online' : 'Offline'}
            </ContactStatus>
          </ContactInfo>
          <ActionButton
            onClick={() => handleStartChat(contact)}
            title="Start Chat"
          >
            <FiMessageCircle />
          </ActionButton>
          <ActionButton
            onClick={() => handleRemoveContact(contact.id)}
            title="Remove Contact"
          >
            ×
          </ActionButton>
        </ContactItem>
      ))}
    </ContactListContainer>
  );
};

export default ContactList;
