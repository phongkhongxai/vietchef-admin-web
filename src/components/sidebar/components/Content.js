import { Box, Flex, Stack } from '@chakra-ui/react';
import Brand from 'components/sidebar/components/Brand';
import Links from 'components/sidebar/components/Links';
import React from 'react';

function SidebarContent(props) {
  const { routes } = props;

  return (
    <Flex direction="column" height="100%" pt="25px" px="16px">
      <Brand />
      <Stack direction="column" mb="auto" mt="8px">
        <Box ps="10px" pe={{ md: '16px', '2xl': '1px' }}>
          <Links routes={routes} />
        </Box>
      </Stack>
    </Flex>
  );
}

export default SidebarContent;