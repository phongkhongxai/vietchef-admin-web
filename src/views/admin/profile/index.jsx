import {
  Box,
  Button,
  Flex,
  Input,
  Select,
  Spinner,
  Text,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import Banner from 'views/admin/profile/components/Banner';
import avatar from 'assets/img/avatars/avatar4.png';
import React, { useEffect, useState } from 'react';
import useAxios from 'config/AXIOS_API';
import useAxiosFormData from 'config/AXIOS_API_FORM';

export default function Overview() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const axiosInstance = useAxios();
  const axiosFormdata = useAxiosFormData();
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [selectedTab, setSelectedTab] = useState('profile');

  const boxBg = useColorModeValue('white', 'gray.800');
  const borderClr = useColorModeValue('gray.300', 'gray.600');
  const headingColor = useColorModeValue('gray.800', 'white');
  const labelColor = useColorModeValue('gray.600', 'white');
  const inputHoverBg = useColorModeValue('gray.100', 'gray.700');
  const toast = useToast();

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get('/users/profile');
      const data = response.data;
      setProfile(data);
      setFormData({
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        dob: data.dob ? data.dob.split('T')[0] : '',
        gender: data.gender || '',
      });
      setLoading(false);
      console.log('Fetched profile:', data);
    } catch (error) {
      setError('Failed to load profile');
      setLoading(false);
      console.error('Fetch profile error:', error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    setUpdating(true);
    setError(null);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('fullName', formData.fullName);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('dob', formData.dob);
      formDataToSend.append('gender', formData.gender);

      const response = await axiosFormdata.put('/users/profile', formDataToSend);
      console.log('Update response:', response.data);

      if (response.status === 200) {
        await fetchProfile();
        setEditMode(false);
        toast({
          title: 'Success',
          description: 'Profile updated successfully.',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
      }
    } catch (error) {
      setError('Failed to update profile');
      console.error('Update error:', error.response?.data || error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
        <Spinner size="xl" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      const response = await axiosInstance.put('/users/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      if (response.status === 200) {
        setPasswordSuccess('Password changed successfully.');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      }
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || 'Failed to change password',
      );
    }
  };

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      minH="100vh"
      px={{ base: '20px', md: '40px' }}
      pt={{ base: '100px', md: '80px', xl: '80px' }}
      pb="40px"
    >
      <Flex mb="20px" gap="10px" justify="center">
        <Button
          colorScheme="teal"
          onClick={() => setSelectedTab('profile')}
          variant={selectedTab === 'profile' ? 'solid' : 'outline'}
          _hover={{ bg: 'teal.600', color: 'white' }}
          transition="all 0.2s"
          w="150px"
          h="40px"
          fontSize="sm"
          fontWeight="semibold"
        >
          <Text color={selectedTab === 'profile' ? 'white' : headingColor}>
            Profile Overview
          </Text>
        </Button>

        <Button
          colorScheme="teal"
          onClick={() => setSelectedTab('password')}
          variant={selectedTab === 'password' ? 'solid' : 'outline'}
          _hover={{ bg: 'teal.600', color: 'white' }}
          transition="all 0.2s"
          w="150px"
          h="40px"
          fontSize="sm"
          fontWeight="semibold"
        >
          <Text color={selectedTab === 'password' ? 'white' : headingColor}>
            Change Password
          </Text>
        </Button>
      </Flex>

      <Flex
        w={{ base: '100%', md: '80%', lg: '60%' }}
        maxW="800px"
        direction="column"
        gap="20px"
        align="flex-start"
      >
        {selectedTab === 'profile' && (
          <Flex
            direction={{ base: 'column', md: 'row' }}
            gap={{ base: '20px', md: '40px' }}
            w="100%"
            borderWidth="1px"
            borderStyle="solid"
            borderColor={borderClr}
            borderRadius="md"
            bg={boxBg}
            boxShadow="lg"
            p={{ base: '20px', md: '30px' }}
          >
            <Banner
              avatar={profile.avatarUrl || avatar}
              name={profile.fullName}
              role="Admin"
              w={{ base: '100%', md: '30%' }}
              maxW="250px"
            />
            <Box
              w={{ base: '100%', md: '70%' }}
              p={{ base: '10px', md: '15px' }}
              bg={boxBg}
              borderRadius="md"
            >
              <Flex justify="space-between" align="center" mb="20px">
                <Text
                  fontSize="xl"
                  fontWeight="bold"
                  color={headingColor}
                >
                  Account Settings
                </Text>
                {!editMode && (
                  <Button
                    colorScheme="teal"
                    onClick={() => setEditMode(true)}
                    size="sm"
                  >
                    Edit Profile
                  </Button>
                )}
              </Flex>
              <Flex direction="column" gap="15px">
                <Box>
                  <Text mb="5px" fontWeight="medium" color={labelColor}>Full Name</Text>
                  <Input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    color={labelColor}
                    borderRadius="md"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                    isDisabled={!editMode}
                  />
                </Box>
                <Box>
                  <Text mb="5px" fontWeight="medium" color={labelColor}>Email address</Text>
                  <Input
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    color={labelColor}
                    isDisabled
                    borderRadius="md"
                    _hover={{ bg: inputHoverBg }}
                  />
                </Box>
                <Box>
                  <Text mb="5px" fontWeight="medium" color={labelColor}>Phone Number</Text>
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    color={labelColor}
                    borderRadius="md"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                    isDisabled={!editMode}
                  />
                </Box>
                <Box>
                  <Text mb="5px" fontWeight="medium" color={labelColor}>Date of Birth</Text>
                  <Input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleInputChange}
                    color={labelColor}
                    borderRadius="md"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                    isDisabled={!editMode}
                  />
                </Box>
                <Box>
                  <Text mb="5px" fontWeight="medium" color={labelColor}>Gender</Text>
                  <Select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    placeholder="Select gender"
                    borderRadius="md"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                    isDisabled={!editMode}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </Select>
                </Box>
                {editMode && (
                  <Button
                    mt="20px"
                    colorScheme="teal"
                    onClick={handleUpdate}
                    isLoading={updating}
                    loadingText="Updating"
                    borderRadius="md"
                    _hover={{ bg: 'teal.600' }}
                  >
                    Update
                  </Button>
                )}
              </Flex>
            </Box>
          </Flex>
        )}

        {selectedTab === 'password' && (
          <Box
            w="100%"
            maxW="500px"
            mt="40px"
            p={{ base: '20px', md: '30px' }}
            borderWidth="1px"
            borderRadius="lg"
            bg={boxBg}
            boxShadow="md"
            borderColor={borderClr}
          >
            <Text
              fontSize="2xl"
              fontWeight="bold"
              mb="20px"
              color={headingColor}
            >
              Change Password
            </Text>

            <Flex direction="column" gap="15px">
              <Box>
                <Text mb="5px" fontWeight="medium" color={labelColor}>Current Password</Text>
                <Input
                  name="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordInputChange}
                  color={labelColor}
                  borderRadius="md"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                  size="lg"
                />
              </Box>

              <Box>
                <Text mb="5px" fontWeight="medium" color={labelColor}>New Password</Text>
                <Input
                  name="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordInputChange}
                  color={labelColor}
                  borderRadius="md"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                  size="lg"
                />
              </Box>

              <Box>
                <Text mb="5px" fontWeight="medium" color={labelColor}>Confirm New Password</Text>
                <Input
                  name="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordInputChange}
                  color={labelColor}
                  borderRadius="md"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
                  size="lg"
                />
              </Box>

              {passwordError && (
                <Text
                  color="red.500"
                  fontSize="sm"
                  bg="red.50"
                  p="8px"
                  borderRadius="md"
                >
                  {passwordError}
                </Text>
              )}

              {passwordSuccess && (
                <Text
                  color="green.500"
                  fontSize="sm"
                  bg="green.50"
                  p="8px"
                  borderRadius="md"
                >
                  {passwordSuccess}
                </Text>
              )}

              <Button
                mt="20px"
                colorScheme="teal"
                onClick={handleChangePassword}
                loadingText="Changing"
                size="lg"
                borderRadius="md"
                _hover={{ bg: 'teal.600' }}
              >
                Change Password
              </Button>
            </Flex>
          </Box>
        )}
      </Flex>
    </Flex>
  );
}