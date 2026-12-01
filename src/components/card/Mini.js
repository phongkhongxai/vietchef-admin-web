import {
  Flex,
  Stat,
  StatLabel,
  StatNumber,
  useColorModeValue,
  Text,
} from '@chakra-ui/react';
import Card from 'components/card/Card.js';
import React from 'react';

export default function Mini(props) {
  const {
    startContent,
    startContent1,
    startContent2,
    endContent,
    name,
    name1,
    name2,
    growth,
    value,
    value1,
    value2,
  } = props;
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const textColorSecondary = 'secondaryGray.600';

  return (
    <Card py="15px" px="12px">
      <Flex
        my="auto"
        h="100%"
        align={{ base: 'center', xl: 'start' }}
        justify={{ base: 'center', xl: 'space-between' }}
      >
        {/* First Stat */}
        <Flex align="center" minW="120px">
          {startContent && (
            <Flex mr="12px">
              {startContent}
            </Flex>
          )}
          <Stat>
            <StatLabel
              lineHeight="100%"
              color={textColorSecondary}
              fontSize={{ base: 'sm' }}
            >
              {name}
            </StatLabel>
            <StatNumber
              color={textColor}
              fontSize={{ base: '2xl' }}
            >
              {value ?? 'N/A'}
            </StatNumber>
            {growth ? (
              <Flex align="center">
                <Text color="green.500" fontSize="xs" fontWeight="700" me="5px">
                  {growth}
                </Text>
                <Text color="secondaryGray.600" fontSize="xs" fontWeight="400">
                  since last month
                </Text>
              </Flex>
            ) : null}
          </Stat>
        </Flex>

        {/* Second and Third Stats */}
        <Flex
          align="center"
          gap={{ base: '8px', md: '12px' }} // Reduced gap for closer spacing
          flex="1"
          justify={{ base: 'center', md: 'flex-start' }} // Changed to flex-start
          mt={{ base: '20px', md: '0px' }}
        >
          {/* Second Stat */}
          {name1 && (
            <Flex align="center" minW="100px">
              {startContent1 && (
                <Flex mr="8px">
                  {startContent1}
                </Flex>
              )}
              <Stat>
                <StatLabel
                  lineHeight="100%"
                  color={textColorSecondary}
                  fontSize={{ base: 'sm' }}
                >
                  {name1}
                </StatLabel>
                <StatNumber
                  color={textColor}
                  fontSize={{ base: 'xl', md: '2xl' }}
                >
                  {value1 ?? 'N/A'}
                </StatNumber>
              </Stat>
            </Flex>
          )}

          {/* Third Stat */}
          {name2 && (
            <Flex align="center" minW="100px">
              {startContent2 && (
                <Flex mr="8px">
                  {startContent2}
                </Flex>
              )}
              <Stat>
                <StatLabel
                  lineHeight="100%"
                  color={textColorSecondary}
                  fontSize={{ base: 'sm' }}
                >
                  {name2}
                </StatLabel>
                <StatNumber
                  color={textColor}
                  fontSize={{ base: 'xl', md: '2xl' }}
                >
                  {value2 ?? 'N/A'}
                </StatNumber>
              </Stat>
            </Flex>
          )}
        </Flex>

        {/* End Content */}
        <Flex ms={{ base: '0px', md: 'auto' }} w="max-content" align="center">
          {endContent}
        </Flex>
      </Flex>
    </Card>
  );
}