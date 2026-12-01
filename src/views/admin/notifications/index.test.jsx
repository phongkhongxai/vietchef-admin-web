import React from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import BroadcastNotifications from './index';

const mockPost = jest.fn();
jest.mock('config/AXIOS_API', () => () => ({ post: mockPost }));

beforeEach(() => mockPost.mockReset());

function openDraft() {
  render(<ChakraProvider><BroadcastNotifications /></ChakraProvider>);
  fireEvent.change(screen.getByRole('textbox', { name: 'Tiêu đề' }), { target: { value: ' VietChef ' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Nội dung' }), { target: { value: ' Nội dung thử ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Gửi cho tất cả' }));
}

test('sends only after confirmation and reports the recipient count', async () => {
  mockPost.mockResolvedValueOnce({ data: { recipientCount: 2 } });
  openDraft();
  expect(mockPost).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận gửi' }));

  expect(mockPost).toHaveBeenCalledTimes(1);
  expect(mockPost).toHaveBeenCalledWith('/notifications/send-all', { title: 'VietChef', body: 'Nội dung thử' });
  expect(await screen.findByText('Đã lưu thông báo cho 2 tài khoản.')).toBeTruthy();
});

test('cancelling confirmation keeps the draft and makes no requests', async () => {
  openDraft();
  fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));

  expect(mockPost).not.toHaveBeenCalled();
  expect((await screen.findByRole('textbox', { name: 'Tiêu đề' })).value).toBe(' VietChef ');
});
