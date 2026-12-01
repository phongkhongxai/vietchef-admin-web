/* eslint-disable */
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Box,
  Flex,
  HStack,
  Text,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  useColorModeValue,
} from '@chakra-ui/react';

export function SidebarLinks(props) {
  let location = useLocation();
  let activeColor = useColorModeValue('gray.700', 'white');
  let inactiveColor = useColorModeValue('secondaryGray.600', 'secondaryGray.600');
  let activeIcon = useColorModeValue('brand.500', 'white');
  let textColor = useColorModeValue('secondaryGray.500', 'white');
  let brandColor = useColorModeValue('brand.500', 'brand.400');

  const { routes } = props;

  const activeRoute = (routePath) => {
    const isActive = location.pathname === routePath;
    console.log(`Checking route: ${routePath}, Current path: ${location.pathname}, Active: ${isActive}`);
    return isActive;
  };

  const createLinks = (routes) => {
    return routes.map((route, index) => {
      if (route.category) {
        return (
          <>
            <Text
              fontSize={'md'}
              color={activeColor}
              fontWeight="bold"
              mx="auto"
              ps={{
                sm: '10px',
                xl: '16px',
              }}
              pt="18px"
              pb="12px"
              key={index}
            >
              {route.name}
            </Text>
            {createLinks(route.items)}
          </>
        );
      }

      const hasChildren = route.children && route.children.length > 0;
      const routePath = `${route.layout}${route.path}`;

      if (hasChildren) {
        return (
          <Accordion key={index} allowToggle>
            <AccordionItem border="none">
              <AccordionButton
                py="5px"
                ps="10px"
                _hover={{ bg: 'gray.100' }}
                borderRadius="5px"
              >
                <HStack spacing="26px" flex="1">
                  <Flex w="100%" alignItems="center" justifyContent="center">
                    <Box color={activeIcon} me="18px">
                      {route.icon}
                    </Box>
                    <Text
                      me="auto"
                      color={activeColor}
                      fontWeight="bold"
                      fontSize="sm"
                    >
                      {route.name}
                    </Text>
                  </Flex>
                </HStack>
                <AccordionIcon color={activeColor} />
              </AccordionButton>
              <AccordionPanel pb={2} pl="40px">
                {route.children.map((child, childIndex) => {
                  const childPath = `${child.layout}${child.path}`;
                  const isChildActive = activeRoute(childPath);
                  return (
                    <NavLink key={childIndex} to={childPath}>
                      <Box py="5px" ps="10px">
                        <HStack spacing={isChildActive ? '22px' : '26px'}>
                          <Text
                            me="auto"
                            color={isChildActive ? activeColor : inactiveColor}
                            fontWeight={isChildActive ? 'bold' : 'normal'}
                            fontSize="sm"
                          >
                            {child.name}
                          </Text>
                          <Box
                            h="36px"
                            w="4px"
                            bg={isChildActive ? brandColor : 'transparent'}
                            borderRadius="5px"
                          />
                        </HStack>
                      </Box>
                    </NavLink>
                  );
                })}
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        );
      }

      if (
        route.layout === '/admin' ||
        route.layout === '/auth' ||
        route.layout === '/rtl'
      ) {
        return (
          <NavLink key={index} to={routePath}>
            {route.icon ? (
              <Box>
                <HStack
                  spacing={activeRoute(routePath) ? '22px' : '26px'}
                  py="5px"
                  ps="10px"
                >
                  <Flex w="100%" alignItems="center" justifyContent="center">
                    <Box
                      color={activeRoute(routePath) ? activeIcon : textColor}
                      me="18px"
                    >
                      {route.icon}
                    </Box>
                    <Text
                      me="auto"
                      color={activeRoute(routePath) ? activeColor : textColor}
                      fontWeight={activeRoute(routePath) ? 'bold' : 'normal'}
                      fontSize="sm"
                    >
                      {route.name}
                    </Text>
                  </Flex>
                  <Box
                    h="36px"
                    w="4px"
                    bg={activeRoute(routePath) ? brandColor : 'transparent'}
                    borderRadius="5px"
                  />
                </HStack>
              </Box>
            ) : (
              <Box>
                <HStack
                  spacing={activeRoute(routePath) ? '22px' : '26px'}
                  py="5px"
                  ps="10px"
                >
                  <Text
                    me="auto"
                    color={activeRoute(routePath) ? activeColor : inactiveColor}
                    fontWeight={activeRoute(routePath) ? 'bold' : 'normal'}
                    fontSize="sm"
                  >
                    {child.name}
                  </Text>
                  <Box h="36px" w="4px" bg="brand.400" borderRadius="5px" />
                </HStack>
              </Box>
            )}
          </NavLink>
        );
      }
    });
  };

  return createLinks(routes);
}

export default SidebarLinks;