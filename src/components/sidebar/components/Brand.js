import React from 'react';

// Chakra imports
import { Flex, Image, Text, useColorModeValue } from '@chakra-ui/react';

// Custom components
import { HSeparator } from 'components/separator/Separator';
import vietchetLogo from '../../../assets/img/logo.png';

export function SidebarBrand() {
  //   Chakra color mode
  let logoColor = useColorModeValue('navy.700', 'white');

  return (
    <Flex direction="column" align="center">
      <Flex align="center" direction="row" mb="20px">
        <Image src={vietchetLogo} alt="VietChef logo" h="60px" mr="10px" />
        <Text fontSize="xl" fontWeight="bold" color={logoColor}>
          VietChef
        </Text>
      </Flex>
      <HSeparator mb="20px" />
    </Flex>
  );
}

export default SidebarBrand;
