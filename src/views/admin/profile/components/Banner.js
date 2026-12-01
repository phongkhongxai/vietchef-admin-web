import { Avatar, Flex, Text, useColorModeValue } from "@chakra-ui/react";
import Card from "components/card/Card.js";
import React from "react";

export default function Banner(props) {
  const { avatar, name, role, ...rest } = props;
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white");
  const textColorSecondary = "gray.400";
  const borderColor = useColorModeValue("white !important", "#111C44 !important");

  return (
    <Card
      p={{ base: "20px", md: "25px" }}
      w="100%"
      borderRadius="md"
      boxShadow="md"
      bgGradient="linear(to-b, gray.100, gray.300)"
      color="white"
      {...rest}
    >
      <Flex direction="column" align="center" mt="20px">
        <Avatar
          src={avatar}
          h={{ base: "80px", md: "100px" }}
          w={{ base: "80px", md: "100px" }}
          mb="10px"
          border="4px solid"
          borderColor={borderColor}
          bg={borderColor}
          alt={`${name}'s profile picture`}
        />
        <Text
          color={textColorPrimary}
          fontWeight="bold"
          fontSize={{ base: "lg", md: "xl" }}
          textAlign="center"
          whiteSpace="nowrap"
        >
          {name}
        </Text>
        <Text
          color={textColorSecondary}
          fontSize={{ base: "sm", md: "md" }}
          textAlign="center"
        >
          {role}
        </Text>
      </Flex>
    </Card>
  );
}