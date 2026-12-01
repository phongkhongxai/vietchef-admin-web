import React, { useRef, useState } from 'react';
import {
  Alert,
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertIcon,
  Box,
  Button,
  FormControl,
  FormHelperText,
  FormLabel,
  Heading,
  Input,
  Stack,
  Text,
  Textarea,
} from '@chakra-ui/react';
import Card from 'components/card/Card';
import useAxios from 'config/AXIOS_API';
import { errorMessage } from 'config/session';

const titleLimit = 100;
const bodyLimit = 255;

export default function BroadcastNotifications() {
  const api = useAxios();
  const cancelRef = useRef(null);
  const sendInFlight = useRef(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const canSend = Boolean(title.trim() && body.trim());

  function openConfirmation(event) {
    event.preventDefault();
    if (!canSend || sendInFlight.current) return;
    setFeedback(null);
    setConfirmationOpen(true);
  }

  async function send() {
    if (!confirmationOpen || !canSend || sendInFlight.current) return;
    sendInFlight.current = true;
    setSending(true);
    try {
      const { data } = await api.post('/notifications/send-all', { title: title.trim(), body: body.trim() });
      const count = data?.recipientCount;
      if (!Number.isInteger(count) || count < 0) throw new Error('Máy chủ chưa xác nhận số tài khoản nhận thông báo.');
      if (count > 0) {
        setFeedback({ status: 'success', text: `Đã lưu thông báo cho ${count} tài khoản.` });
        setTitle('');
        setBody('');
      } else {
        setFeedback({ status: 'info', text: 'Không có tài khoản khách hàng hoặc đầu bếp đang hoạt động.' });
      }
    } catch (error) {
      setFeedback({ status: 'error', text: errorMessage(error, 'Không thể gửi thông báo.') });
    } finally {
      sendInFlight.current = false;
      setSending(false);
      setConfirmationOpen(false);
    }
  }

  function closeConfirmation() {
    if (!sendInFlight.current) setConfirmationOpen(false);
  }

  return (
    <Box pt={{ base: '130px', md: '80px' }}>
      <Card maxW="680px" p={{ base: 5, md: 8 }}>
        <Stack as="form" spacing={5} onSubmit={openConfirmation}>
          <Box>
            <Heading size="md">Gửi thông báo</Heading>
            <Text mt={2} fontSize="sm">Người nhận là tất cả khách hàng và đầu bếp đang hoạt động.</Text>
          </Box>

          <FormControl isRequired isDisabled={sending}>
            <FormLabel>Tiêu đề</FormLabel>
            <Input value={title} maxLength={titleLimit} onChange={event => setTitle(event.target.value)} />
            <FormHelperText>{title.length}/{titleLimit} ký tự</FormHelperText>
          </FormControl>

          <FormControl isRequired isDisabled={sending}>
            <FormLabel>Nội dung</FormLabel>
            <Textarea value={body} maxLength={bodyLimit} rows={4} onChange={event => setBody(event.target.value)} />
            <FormHelperText>{body.length}/{bodyLimit} ký tự</FormHelperText>
          </FormControl>

          {feedback && (
            <Alert status={feedback.status} borderRadius="md">
              <AlertIcon />
              {feedback.text}
            </Alert>
          )}

          <Button type="submit" colorScheme="teal" alignSelf="flex-start" isDisabled={!canSend || sending}>
            Gửi cho tất cả
          </Button>
        </Stack>
      </Card>

      <AlertDialog
        isOpen={confirmationOpen}
        onClose={closeConfirmation}
        leastDestructiveRef={cancelRef}
        closeOnEsc={!sending}
        closeOnOverlayClick={!sending}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>Xác nhận gửi thông báo</AlertDialogHeader>
            <AlertDialogBody>
              <Text mb={3}>Gửi nội dung sau tới tất cả khách hàng và đầu bếp đang hoạt động?</Text>
              <Text fontWeight="semibold" overflowWrap="anywhere">{title.trim()}</Text>
              <Text mt={1} whiteSpace="pre-wrap" overflowWrap="anywhere">{body.trim()}</Text>
            </AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button ref={cancelRef} onClick={closeConfirmation} isDisabled={sending}>Hủy</Button>
              <Button colorScheme="teal" onClick={send} isLoading={sending}>Xác nhận gửi</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}
