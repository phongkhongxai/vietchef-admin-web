import React, { useState } from 'react';
import {
  Box,
  Flex,
  Heading,
  Text,
  Button,
  Image,
  Container,
  Link,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
} from '@chakra-ui/react';
import { HamburgerIcon } from '@chakra-ui/icons';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Logo from 'assets/img/logo.png'; // Adjusted path; update if needed
// import QRCodeImage from 'assets/img/VietChef_qrcode.png'
import QRCodeImage from 'assets/img/frame.png'

const LandingPage = () => {
  const [showQR, setShowQR] = useState(false);
  const navigate = useNavigate();

  const toggleQR = () => {
    setShowQR(!showQR);
  };

  const handleLoginClick = () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      navigate('/admin');
    } else {
      navigate('/auth/sign-in');
    }
  };

  return (
    <Box minH="100vh" display="flex" flexDir="column" bg="gray.100">
      {/* Header */}
      <Box as="header" bg="brown.600" color="white" py={{ base: 4, md: 6 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Flex justify="space-between" align="center">
            <Flex align="center">
              <Image
                src={Logo}
                alt="VietChef Logo"
                boxSize={{ base: '50px', md: '70px' }}
                mr={2}
                objectFit="contain"
              />
              <Heading as="h1" size={{ base: 'lg', md: 'xl' }}>
                VietChef
              </Heading>
            </Flex>
            {/* Desktop Navigation */}
            <Flex
              as="nav"
              gap={4}
              display={{ base: 'none', md: 'flex' }}
              align="center"
            >
              <Link href="#features" _hover={{ textDecor: 'underline' }}>
                Features
              </Link>
              <Link href="#about" _hover={{ textDecor: 'underline' }}>
                About
              </Link>
              <Link href="#contact" _hover={{ textDecor: 'underline' }}>
                Contact
              </Link>
              <Button
                onClick={handleLoginClick}
                variant="link"
                _hover={{ textDecor: 'underline' }}
              >
                Login
              </Button>
            </Flex>
            {/* Mobile Navigation */}
            <Menu>
              <MenuButton
                as={IconButton}
                icon={<HamburgerIcon />}
                variant="outline"
                colorScheme="whiteAlpha"
                display={{ base: 'flex', md: 'none' }}
                aria-label="Open menu"
              />
              <MenuList bg="brown.600" color="black" borderColor="brown.700">
                <MenuItem as="a" href="#features" _hover={{ bg: 'brown.700' }}>
                  Features
                </MenuItem>
                <MenuItem as="a" href="#about" _hover={{ bg: 'brown.700' }}>
                  About
                </MenuItem>
                <MenuItem as="a" href="#contact" _hover={{ bg: 'brown.700' }}>
                  Contact
                </MenuItem>
                <MenuItem
                  as={RouterLink}
                  to="/auth/sign-in"
                  _hover={{ bg: 'brown.700' }}
                >
                  Login
                </MenuItem>
              </MenuList>
            </Menu>
          </Flex>
        </Container>
      </Box>

      {/* Hero Section */}
      <Box
        as="section"
        bg="green.100"
        py={{ base: 10, md: 20 }}
        textAlign="center"
      >
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Heading
            as="h2"
            size={{ base: 'xl', md: '2xl' }}
            mb={4}
            color="gray.800"
          >
            Savor Authentic Vietnamese Cuisine at Home
          </Heading>
          <Text
            fontSize={{ base: 'md', md: 'lg' }}
            mb={6}
            color="gray.600"
            maxW="2xl"
            mx="auto"
          >
            Hire talented chefs to cook delicious Vietnamese dishes right in
            your kitchen, wherever you are in the world.
          </Text>
          <Button
            onClick={toggleQR}
            bg="brown.600"
            color="white"
            size={{ base: 'md', md: 'lg' }}
            py={{ base: 2, md: 3 }}
            px={{ base: 4, md: 6 }}
            rounded="lg"
            _hover={{ bg: 'brown.700' }}
            minW="150px"
          >
            {showQR ? 'Hide QR Code' : 'Download VietChef App'}
          </Button>
          {showQR && (
            <Box mt={6}>
              <Image
                src={QRCodeImage}
                alt="VietChef App QR Code"
                mx="auto"
                boxSize={{ base: '150px', md: '192px' }}
              />
              <Text color="gray.600" mt={2} fontSize={{ base: 'sm', md: 'md' }}>
                Scan to download the VietChef app
              </Text>
            </Box>
          )}
        </Container>
      </Box>

      {/* Features Section */}
      <Box as="section" id="features" py={{ base: 10, md: 20 }} bg="white">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Heading
            as="h3"
            size={{ base: 'lg', md: 'xl' }}
            textAlign="center"
            mb={{ base: 8, md: 12 }}
            color="gray.800"
          >
            Why Choose VietChef?
          </Heading>
          <Flex
            flexDir={{ base: 'column', md: 'row' }}
            gap={{ base: 4, md: 8 }}
            justify="center"
            align="stretch"
          >
            <Box
              textAlign="center"
              p={{ base: 4, md: 6 }}
              bg="gray.100"
              rounded="lg"
              flex="1"
            >
              <Heading as="h4" size={{ base: 'sm', md: 'md' }} mb={2}>
                Authentic Recipes
              </Heading>
              <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
                Enjoy traditional Vietnamese dishes like Phở, Bánh Mì, and Chả
                Giò, prepared with love and authenticity.
              </Text>
            </Box>
            <Box
              textAlign="center"
              p={{ base: 4, md: 6 }}
              bg="gray.100"
              rounded="lg"
              flex="1"
            >
              <Heading as="h4" size={{ base: 'sm', md: 'md' }} mb={2}>
                Professional Chefs
              </Heading>
              <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
                Connect with skilled Vietnamese chefs who bring their expertise
                to your home.
              </Text>
            </Box>
            <Box
              textAlign="center"
              p={{ base: 4, md: 6 }}
              bg="gray.100"
              rounded="lg"
              flex="1"
            >
              <Heading as="h4" size={{ base: 'sm', md: 'md' }} mb={2}>
                Easy Booking
              </Heading>
              <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
                Book a chef in just a few clicks, tailored to your schedule and
                preferences.
              </Text>
            </Box>
          </Flex>
        </Container>
      </Box>

      {/* About Section */}
      <Box as="section" id="about" py={{ base: 10, md: 20 }} bg="green.50">
        <Container
          maxW="container.xl"
          px={{ base: 4, md: 6 }}
          textAlign="center"
        >
          <Heading
            as="h3"
            size={{ base: 'lg', md: 'xl' }}
            mb={6}
            color="gray.800"
          >
            About VietChef
          </Heading>
          <Text
            fontSize={{ base: 'md', md: 'lg' }}
            color="gray.600"
            maxW="2xl"
            mx="auto"
          >
            VietChef was created to bring the taste of Vietnam to Vietnamese
            communities abroad. We understand how much you miss home-cooked
            meals, and our mission is to make those flavors accessible through
            talented chefs who share your love for Vietnamese culture.
          </Text>
        </Container>
      </Box>

      {/* Contact Section */}
      <Box as="section" id="contact" py={{ base: 10, md: 20 }} bg="white">
        <Container
          maxW="container.xl"
          px={{ base: 4, md: 6 }}
          textAlign="center"
        >
          <Heading
            as="h3"
            size={{ base: 'lg', md: 'xl' }}
            mb={6}
            color="gray.800"
          >
            Get in Touch
          </Heading>
          <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.600" mb={6}>
            Have questions or need support? Reach out to us!
          </Text>
          <Button
            as="a"
            href="mailto:apehome8386@gmail.com"
            bg="brown.600"
            color="white"
            size={{ base: 'md', md: 'lg' }}
            py={{ base: 2, md: 3 }}
            px={{ base: 4, md: 6 }}
            rounded="lg"
            _hover={{ bg: 'brown.700' }}
            minW="150px"
          >
            Contact Us
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box as="footer" bg="brown.600" color="white" py={{ base: 4, md: 6 }}>
        <Container
          maxW="container.xl"
          px={{ base: 4, md: 6 }}
          textAlign="center"
        >
          <Text fontSize={{ base: 'sm', md: 'md' }}>
            © 2025 VietChef. All rights reserved.
          </Text>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
