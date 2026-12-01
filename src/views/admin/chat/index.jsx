import ApiMediaImage from 'components/ApiMediaImage';
import { chatTime, localChatTime, reconcileMessages } from 'config/chat';
import { CHAT_IMAGE_MAX_BYTES, CHAT_IMAGE_TYPES, uploadChatImage } from 'config/media';
import { API_ORIGIN } from 'config/origin';
import { errorMessage } from 'config/session';
import { AttachmentIcon } from '@chakra-ui/icons';
import {
  Box,
  Flex,
  Text,
  VStack,
  Input,
  Button,
  Avatar,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import React, { useState, useEffect, useRef, useContext, useCallback } from 'react';
import { Stomp } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { AuthContext } from 'contexts/AuthContext';
import useAxios from 'config/AXIOS_API';
import ChatUserPicker from './ChatUserPicker';

const WEB_SOCKET_ENDPOINT = API_ORIGIN + '/ws';

export default function Chat() {
  const bgColor = useColorModeValue('gray.50', 'gray.800');
  const sidebarBg = useColorModeValue('white', 'gray.700');
  const messageBg = useColorModeValue('blue.100', 'blue.600');
  const ownMessageBg = useColorModeValue('teal.100', 'teal.600');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverColor = useColorModeValue('gray.100', 'gray.600');

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const sendInFlight = useRef(false);
  const fileInput = useRef(null);
  const [contact, setContact] = useState(null);
  const [pickingUser, setPickingUser] = useState(false);
  const [conversations, setConversations] = useState([]);
  const activeContactRef = useRef(null);
  const conversationRequest = useRef(0);
  const stompClientRef = useRef(null);
  const toast = useToast();

  const { user } = useContext(AuthContext);
  const axiosInstance = useAxios();

  const fetchConversations = useCallback(async () => {
    if (!user?.sub) return;

    const request = ++conversationRequest.current;
    setConversationsLoading(true);
    try {
      const response = await axiosInstance.get(`/conversations/${encodeURIComponent(user.sub)}`);
      const messagesData = await Promise.all(
        response.data.filter(message => message.senderId === user.sub || message.recipientId === user.sub).map(async (message) => {
          const otherUserId =
            message.senderId === user.sub
              ? message.recipientId
              : message.senderId;
          const otherUserName =
            message.senderId === user.sub
              ? message.recipientName
              : message.senderName;
          let avatarUrl = null;
          try {
            const userResponse = await axiosInstance.get(
              `/users/${encodeURIComponent(otherUserId)}`,
            );
            avatarUrl = userResponse.data?.avatarUrl;
          } catch { /* The avatar can fall back to the contact's initials. */ }

          const messageDate = new Date(chatTime(message.timestamp));
          const now = new Date();

          // Tính số ngày cách nhau
          const diffTime = now.getTime() - messageDate.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

          // Tính năm và tuần
          const sameYear = now.getFullYear() === messageDate.getFullYear();
          const sameWeek =
            now.getFullYear() === messageDate.getFullYear() &&
            getWeekNumber(now) === getWeekNumber(messageDate);

          let displayTime;

          if (diffDays === 0) {
            // Hôm nay -> giờ phút
            displayTime = messageDate.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
          } else if (diffDays === 1) {
            // Hôm qua
            displayTime = 'Yesterday';
          } else if (sameWeek) {
            // Trong tuần -> thứ
            displayTime = messageDate.toLocaleDateString('en-US', {
              weekday: 'long',
            });
          } else if (sameYear) {
            // Trong năm -> ngày/tháng
            displayTime = messageDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: '2-digit',
            });
          } else {
            // Năm trước -> ngày/tháng/năm
            displayTime = messageDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            });
          }

          function getWeekNumber(date) {
            const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
            const pastDaysOfYear =
              (date -
                firstDayOfYear +
                (firstDayOfYear.getTimezoneOffset() -
                  date.getTimezoneOffset()) *
                  60000) /
              86400000;
            return Math.ceil(
              (pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7,
            );
          }

          return {
            id: otherUserId, // Use otherUserId as unique identifier
            username: otherUserId,
            name: otherUserName,
            message: message.content,
            senderId: message.senderId,
            senderName: message.senderName,
            contentType: message.contentType,
            time: displayTime,
            timestamp: chatTime(message.timestamp),
            avatarUrl,
          };
        }),
      );
      messagesData.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
      );
      if (request === conversationRequest.current) setConversations(messagesData);
    } catch {
      if (request !== conversationRequest.current) return;
      toast({
        title: 'Lỗi tải danh sách hội thoại',
        description: 'Không thể tải danh sách hội thoại.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      if (request === conversationRequest.current) setConversationsLoading(false);
    }
  }, [axiosInstance, user?.sub, toast]);

  useEffect(() => {
    if (user?.sub) {
      fetchConversations();
    }
  }, [fetchConversations, user?.sub]);

  const contactId = contact?.id;
  const refreshHistory = useRef(() => {});
  const refreshTimers = useRef([]);

  function selectContact(nextContact) {
    if (sendInFlight.current) return;
    if (activeContactRef.current !== nextContact.id) {
      setInputText('');
      setAttachment(null);
      setMessages([]);
      setHistoryLoading(true);
    }
    activeContactRef.current = nextContact.id;
    setContact(nextContact);
    setPickingUser(false);
  }

  const syncAfterSend = () => {
    refreshTimers.current.forEach(clearTimeout);
    const delays = [400, 1500, 4000];
    refreshTimers.current = delays.map((delay, index) => setTimeout(() => {
      void refreshHistory.current();
      if (index === delays.length - 1) void fetchConversations();
    }, delay));
  };

  useEffect(() => () => refreshTimers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!user?.sub || !contactId) return;
    const controller = new AbortController();
    let requestNumber = 0;
    setMessages([]);
    setHistoryLoading(true);
    const fetchHistory = async () => {
      const request = ++requestNumber;
      try {
        const path = "/messages/" + encodeURIComponent(user.sub) + "/" + encodeURIComponent(contactId);
        const { data } = await axiosInstance.get(path, { signal: controller.signal });
        if (!controller.signal.aborted && request === requestNumber) {
          setMessages(previous => reconcileMessages(data, previous));
        }
      } catch (error) {
        if (!controller.signal.aborted) toast({ title: "Không thể tải lịch sử tin nhắn.", status: "error" });
      }
    };
    refreshHistory.current = fetchHistory;
    void fetchHistory().finally(() => { if (!controller.signal.aborted) setHistoryLoading(false); });
    return () => {
      controller.abort();
      refreshHistory.current = () => {};
    };
  }, [contactId, user?.sub, axiosInstance, toast]);

  useEffect(() => {
    if (!user?.token) return;
    const client = Stomp.over(() => new SockJS(WEB_SOCKET_ENDPOINT));
    client.reconnectDelay = 3000;
    client.debug = () => {};
    stompClientRef.current = client;
    client.connect({ Authorization: "Bearer " + user.token }, () => {
      client.subscribe("/user/queue/messages", frame => {
        const message = JSON.parse(frame.body);
        if (message.senderId === activeContactRef.current && message.recipientId === user.sub) refreshHistory.current();
        void fetchConversations();
      });
      refreshHistory.current();
    });
    return () => {
      stompClientRef.current = null;
      void client.deactivate();
    };
  }, [user?.token, user?.sub, fetchConversations]);

  const selectImage = event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || sendInFlight.current) return;
    if (!CHAT_IMAGE_TYPES.includes(file.type)) {
      toast({ title: 'Hãy chọn ảnh JPG, PNG, WebP hoặc GIF.', status: 'error' });
      return;
    }
    if (!file.size || file.size > CHAT_IMAGE_MAX_BYTES) {
      toast({ title: 'Hãy chọn ảnh có dung lượng tối đa 10 MB.', status: 'error' });
      return;
    }
    setAttachment({ file });
  };

  const sendMessage = async event => {
    event.preventDefault();
    if (sendInFlight.current || !contactId || (!inputText.trim() && !attachment)) return;
    if (!stompClientRef.current?.connected) {
      toast({
        title: 'Lỗi kết nối',
        description: 'Không thể gửi tin nhắn do mất kết nối WebSocket.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    sendInFlight.current = true;
    setIsSending(true);
    try {
      let content = attachment?.url || inputText;
      if (attachment && !attachment.url) {
        content = await uploadChatImage(axiosInstance, contactId, attachment.file);
        setAttachment({ ...attachment, url: content });
      }
      const client = stompClientRef.current;
      if (!client?.connected) throw new Error('Chat đang mất kết nối. Hãy thử gửi lại.');

      const timestamp = localChatTime();
      const contentType = attachment ? 'image' : 'text';
      const newMessage = {
        senderId: user.sub,
        recipientId: contact.id,
        senderName: user.fullName,
        recipientName: contact.name,
        content,
        contentType,
        timestamp,
      };
      
      client.send('/app/chat', {}, JSON.stringify(newMessage));
      setMessages(previous => [...previous, { ...newMessage, pending: true }]);
      syncAfterSend();
      setConversations(prev => [
        { ...contact, message: content, contentType, timestamp, time: formatTimestamp(timestamp) },
        ...prev.filter(conversation => conversation.id !== contact.id),
      ]);
      if (attachment) setAttachment(null);
      else setInputText('');
    } catch (error) {
      toast({
        title: 'Lỗi gửi tin nhắn',
        description: errorMessage(error, 'Không thể gửi tin nhắn. Vui lòng thử lại.'),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      sendInFlight.current = false;
      setIsSending(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    const messageDate = new Date(chatTime(timestamp));
    const now = new Date();
    const diffTime = now.getTime() - messageDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const sameYear = now.getFullYear() === messageDate.getFullYear();
    const sameWeek =
      now.getFullYear() === messageDate.getFullYear() &&
      getWeekNumber(now) === getWeekNumber(messageDate);

    function getWeekNumber(date) {
      const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
      const pastDaysOfYear =
        (date -
          firstDayOfYear +
          (firstDayOfYear.getTimezoneOffset() - date.getTimezoneOffset()) *
            60000) /
        86400000;
      return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    }

    if (diffDays === 0) {
      return messageDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (sameWeek) {
      return messageDate.toLocaleDateString('en-US', { weekday: 'long' });
    } else if (sameYear) {
      return messageDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
      });
    } else {
      return messageDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    }
  };

  return (
    <Box
      pt={{ base: '130px', md: '80px', xl: '80px' }}
      px={{ base: 4, md: 6 }}
      bg={bgColor}
    >
      {pickingUser && <ChatUserPicker client={axiosInstance} currentUsername={user.sub}
        onSelect={selectContact} onClose={() => setPickingUser(false)} />}
      <Flex
        direction={{ base: 'column', md: 'row' }}
        height="calc(100vh - 150px)"
        border="1px solid"
        borderColor={borderColor}
        borderRadius="lg"
        boxShadow="md"
        overflow="hidden"
      >
        {/* Sidebar - Conversation List */}
        <Box
          w={{ base: '100%', md: '300px' }}
          bg={sidebarBg}
          p={4}
          borderRight={{ md: `1px solid ${borderColor}` }}
          overflowY="auto"
        >
          <Text fontSize="xl" fontWeight="semibold" mb={4} color="gray.700">
            Người nhắn tin
          </Text>
          <Button mb={4} w="100%" colorScheme="teal" variant="outline" onClick={() => setPickingUser(true)}
            isDisabled={!user?.sub || isSending}>Trò chuyện mới</Button>
          {conversationsLoading && !conversations.length ? (
            <Text textAlign="center">Đang tải...</Text>
          ) : conversations.length ? (
            <VStack align="stretch" spacing={2}>
              {conversations.map((conv) => (
                <Flex
                  key={conv.id}
                  align="center"
                  p={2}
                  borderRadius="md"
                  _hover={{
                    bg:
                      contact && contact.id === conv.id
                        ? 'blue.200'
                        : hoverColor,
                    cursor: 'pointer',
                  }}
                  transition="background 0.2s"
                  onClick={() =>
                    selectContact({
                      id: conv.id,
                      name: conv.name,
                      avatarUrl: conv.avatarUrl,
                    })
                  }
                  bg={
                    contact && contact.id === conv.id ? 'blue.100' : sidebarBg
                  }
                >
                  <Avatar
                    size="sm"
                    name={conv.name}
                    src={conv.avatarUrl}
                    mr={3}
                  />
                  <Box flex="1">
                    <Flex justify="space-between">
                      <Text fontSize="md" fontWeight="medium">
                        {conv.name}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {conv.time}
                      </Text>
                    </Flex>
                    <Text fontSize="sm" color="gray.600" noOfLines={1}>
                      {conv.contentType === 'image' ? 'Ảnh' : conv.message}
                    </Text>
                  </Box>
                </Flex>
              ))}
            </VStack>
          ) : (
            <Text textAlign="center">Không có hội thoại nào</Text>
          )}
        </Box>

        {/* Chat Area */}
        <Box flex="1" p={4} display="flex" flexDirection="column">
          <Flex direction="column" flex="1" overflow="hidden">
            <Box
              flex="1"
              mb={4}
              p={4}
              bg={useColorModeValue('white', 'gray.700')}
              borderRadius="md"
              border="1px solid"
              borderColor={borderColor}
              overflowY="auto"
            >
              {historyLoading ? (
                <Text textAlign="center">Đang tải...</Text>
              ) : contact ? (
                <VStack align="stretch" spacing={3}>
                  <Box
                    borderBottomWidth="1px"
                    padding="15px"
                    display="flex"
                    flexDirection="row"
                  >
                    <Avatar
                      size="md"
                      name={contact.name}
                      src={contact.avatarUrl}
                      mr={3}
                    />
                    <Text fontSize="18px" fontWeight="bold">
                      {contact.name}
                    </Text>
                  </Box>
                  {!messages.length && <Text textAlign="center" fontSize="sm" color="gray.500">Chưa có tin nhắn.</Text>}
                  {messages.map((msg, index) => (
                    <Box
                      key={index}
                      alignSelf={
                        msg.senderId === user.sub ? 'flex-end' : 'flex-start'
                      }
                      bg={msg.senderId === user.sub ? ownMessageBg : messageBg}
                      p={3}
                      borderRadius="lg"
                      maxW="70%"
                    >
                      {msg.contentType === 'image' ? (
                        <ApiMediaImage
                          src={msg.content}
                          alt="Chat image"
                          style={{ maxWidth: '200px', borderRadius: '8px' }}
                        />
                      ) : (
                        <Text
                          fontSize="sm"
                          fontWeight="medium"
                          color="gray.800"
                        >
                          <b>{msg.senderId === user.sub}</b>
                          {msg.content}
                        </Text>
                      )}
                    </Box>
                  ))}
                </VStack>
              ) : (
                <Text textAlign="center">
                  Chọn một người để bắt đầu trò chuyện
                </Text>
              )}
            </Box>

            {contact && (
              <Box as="form" onSubmit={sendMessage}>
                {attachment && (
                  <Flex gap={2} align="center" mb={2}>
                    <Text fontSize="sm" noOfLines={1}>{attachment.file.name}</Text>
                    <Button type="button" size="sm" variant="ghost" isDisabled={isSending} onClick={() => setAttachment(null)}>Bỏ ảnh</Button>
                  </Flex>
                )}
                <Flex gap={2} align="center">
                  <Input type="file" hidden ref={fileInput} accept={CHAT_IMAGE_TYPES.join(',')} aria-label="Chọn ảnh chat"
                    isDisabled={isSending} onChange={selectImage} />
                  <Button type="button" size="lg" variant="outline" aria-label="Đính kèm ảnh" title="Đính kèm ảnh"
                    isDisabled={isSending} onClick={() => fileInput.current?.click()}>
                    <AttachmentIcon />
                  </Button>
                  <Input
                    placeholder="Nhập tin nhắn..."
                    size="lg"
                    borderColor={borderColor}
                    _focus={{
                      borderColor: 'teal.500',
                      boxShadow: '0 0 0 1px teal.500',
                    }}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    isDisabled={isSending}
                  />
                  <Button
                    colorScheme="teal"
                    type="submit"
                    size="lg"
                    px={6}
                    _hover={{ transform: 'translateY(-1px)', boxShadow: 'sm' }}
                    transition="all 0.2s"
                    isLoading={isSending}
                    isDisabled={!inputText.trim() && !attachment}
                  >
                    Gửi
                  </Button>
                </Flex>
              </Box>
            )}
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}
