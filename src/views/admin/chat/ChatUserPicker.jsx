import React, { useEffect, useState } from 'react';
import {
  Alert,
  AlertIcon,
  Avatar,
  Box,
  Button,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react';

const pageSize = 10;

export default function ChatUserPicker({ client, currentUsername, onClose, onSelect }) {
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    client.get('/admin/users', {
      params: { pageNo: page, pageSize, sortBy: 'username', sortDir: 'asc' },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setUsers(data.content.filter(user => user.username && user.username !== currentUsername && !user.banned));
      setTotalPages(data.totalPages);
    }).catch(() => {
      if (!controller.signal.aborted) setError('Không thể tải danh sách người dùng.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [client, currentUsername, page, attempt]);

  return (
    <Modal isOpen onClose={onClose} scrollBehavior="inside" size="md">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Chọn người để trò chuyện</ModalHeader>
        <ModalCloseButton aria-label="Đóng" />
        <ModalBody minH="120px">
          {loading ? (
            <Spinner label="Đang tải người dùng" />
          ) : error ? (
            <Alert status="error" borderRadius="md">
              <AlertIcon />
              <Text flex="1">{error}</Text>
              <Button size="sm" onClick={() => setAttempt(value => value + 1)}>Thử lại</Button>
            </Alert>
          ) : users.length ? (
            <VStack spacing={2} align="stretch">
              {users.map(user => (
                <Button key={user.username} variant="ghost" justifyContent="start" height="auto" minH="56px"
                  py={2} gap={3} textAlign="start" onClick={() => onSelect({
                    id: user.username,
                    name: user.fullName || user.username,
                    avatarUrl: user.avatarUrl,
                  })}>
                  <Avatar size="sm" name={user.fullName || user.username} src={user.avatarUrl} />
                  <Box minW={0}>
                    <Text noOfLines={1}>{user.fullName || user.username}</Text>
                    <Text fontWeight="normal" fontSize="sm" noOfLines={1}>@{user.username}</Text>
                  </Box>
                </Button>
              ))}
            </VStack>
          ) : <Text>Trang này không có người dùng để trò chuyện.</Text>}
        </ModalBody>
        {totalPages > 1 && (
          <ModalFooter>
            <HStack spacing={3} w="100%" justify="space-between">
              <Button size="sm" variant="outline" isDisabled={loading || page === 0}
                onClick={() => setPage(value => value - 1)}>Trước</Button>
              <Text fontSize="sm">Trang {page + 1}/{totalPages}</Text>
              <Button size="sm" variant="outline" isDisabled={loading || page + 1 >= totalPages}
                onClick={() => setPage(value => value + 1)}>Tiếp</Button>
            </HStack>
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
}
