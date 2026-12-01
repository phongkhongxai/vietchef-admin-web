import {
  Flex,
  FormControl,
  FormLabel,
  Input,
  Text,
  Button,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import AXIOS_BASE from 'config/AXIOS_BASE';
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function ResetPassword() {
  const textColor = useColorModeValue('navy.700', 'white');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';

  const handleSubmit = async () => {
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await AXIOS_BASE.post('/reset-password', {
        email,
        token,
        newPassword,
      });

      toast({
        title: 'Password reset successful!',
        description: 'You can now sign in with your new password.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      navigate('/auth/sign-in');
    } catch (error) {
      console.error(error);
      setError('Failed to reset password. Please try again.');
    }
  };

  const reSendCode = async () => {
    if (!email) {
      setError('Missing email. Please go back and try again.');
      return;
    }

    try {
      await AXIOS_BASE.post(`/forgot-password?email=${encodeURIComponent(email)}`);
      toast({
        title: 'Success',
        description: 'A new reset code has been sent to your email.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      console.error(error);
      setError('Failed to resend reset link. Please try again.');
    }
  };

  return (
    <Flex
      direction="column"
      justify="center"
      align="center"
      w="100%"
      h="100vh"
      bg="gray.50"
      p={4}
    >
      <Flex
        direction="column"
        justify="center"
        align="center"
        w={{ base: '90%', md: '400px' }}
        bg="white"
        boxShadow="lg"
        borderRadius="md"
        p={8}
      >
        <Text
          fontSize="2xl"
          fontWeight="bold"
          color={textColor}
          mb={4}
          textAlign="center"
        >
          Reset Your Password
        </Text>

        <Text fontSize="md" color="gray.500" mb={6} textAlign="center">
          Enter a new password below to change your password
        </Text>

        <FormControl id="token" isRequired mb={4}>
          <FormLabel fontSize="sm" fontWeight="500" color={textColor}>
            Token
          </FormLabel>
          <Input
            placeholder="Enter the token from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </FormControl>

        <FormControl id="new-password" isRequired mb={4}>
          <FormLabel fontSize="sm" fontWeight="500" color={textColor}>
            New Password
          </FormLabel>
          <Input
            type="password"
            placeholder="Enter your new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </FormControl>

        <FormControl id="confirm-password" isRequired mb={6}>
          <FormLabel fontSize="sm" fontWeight="500" color={textColor}>
            Confirm Password
          </FormLabel>
          <Input
            type="password"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </FormControl>

        {error && (
          <Text color="red.500" mb={4} fontSize="sm" textAlign="center">
            {error}
          </Text>
        )}

        <Button colorScheme="blue" width="100%" mb={3} onClick={handleSubmit}>
          Reset Password
        </Button>

        <Button variant="link" colorScheme="blue" onClick={reSendCode}>
          Resend Code
        </Button>
      </Flex>
    </Flex>
  );
}

export default ResetPassword;
