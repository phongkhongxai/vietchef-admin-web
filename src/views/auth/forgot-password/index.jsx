import {
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Text,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import AXIOS_BASE from 'config/AXIOS_BASE';
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function ForgotPassword() {
  const navigate = useNavigate();
  const textColor = useColorModeValue('navy.700', 'white');
  const brandStars = useColorModeValue('brand.500', 'brand.400');
  const textColorBrand = useColorModeValue('brand.500', 'white');

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    try {
      await AXIOS_BASE.post(`/forgot-password?email=${encodeURIComponent(email)}`);
      toast({
        title: 'Success',
        description: 'Password reset link sent to your email.',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      setError('');
      navigate('/auth/reset-password', { state: { email } });
    } catch (error) {
      console.error(error);
      setError('Failed to send password reset link. Please try again.');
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
        w={{ base: '90%', md: '60%', lg: '40%' }}
        p={8}
        bg="white"
        boxShadow="lg"
        borderRadius="md"
      >
        <Text
          fontSize="2xl"
          fontWeight="bold"
          color={textColor}
          mb={6}
          textAlign="center"
        >
          Forgot your password?
        </Text>
        <Text fontSize="md" color="gray.600" mb={6} textAlign="center">
          Enter your email address and we will send you a password reset link.
        </Text>
        <FormControl id="email" isRequired>
          <FormLabel fontSize="sm" fontWeight="500" color={textColor} mb="4px">
            Email address
          </FormLabel>
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            mb={4}
          />
          <Button
            colorScheme="blue"
            w="100%"
            mt={2}
            onClick={handleForgotPassword}
          >
            Send Reset Link
          </Button>
        </FormControl>

        {error && (
          <Text color="red.500" fontSize="sm" mt={4} textAlign="center">
            {error}
          </Text>
        )}

        <NavLink to="/auth/sign-in">
          <Text color={textColorBrand} fontSize="sm" fontWeight="500" mt={6}>
            Back to Sign-in
          </Text>
        </NavLink>
      </Flex>
    </Flex>
  );
}

export default ForgotPassword;
