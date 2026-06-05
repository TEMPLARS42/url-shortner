import {
  Box,
  Flex,
  Text,
  HStack,
  Badge,
  IconButton,
  Link,
} from "@chakra-ui/react";
import { RiScissorsFill } from "react-icons/ri";
import { FiGithub } from "react-icons/fi";

export default function Navbar() {
  return (
    <Box
      as="nav"
      position="sticky"
      top={0}
      zIndex={100}
      bg="rgba(6,9,18,0.85)"
      backdropFilter="blur(12px)"
      borderBottom="1px solid #1a2a40"
    >
      <Flex
        maxW="1200px"
        mx="auto"
        px={{ base: 4, md: 8 }}
        h="60px"
        align="center"
        justify="space-between"
      >
        <HStack spacing={3}>
          <Box
            w={8}
            h={8}
            borderRadius="lg"
            bg="linear-gradient(135deg, #00c4f5, #a855f7)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            boxShadow="0 0 16px rgba(0,196,245,0.3)"
          >
            <RiScissorsFill color="#060912" size={16} />
          </Box>
          <Text
            fontFamily="heading"
            fontWeight="700"
            fontSize="xl"
            letterSpacing="-0.02em"
            bgGradient="linear(to-r, brand.400, purple.400)"
            bgClip="text"
          >
            snip
          </Text>
          <Badge
            fontFamily="mono"
            fontSize="9px"
            px={1.5}
            py={0.5}
            bg="rgba(0,196,245,0.08)"
            color="brand.500"
            border="1px solid rgba(0,196,245,0.15)"
            borderRadius="sm"
            letterSpacing="0.1em"
          >
            v1.0
          </Badge>
        </HStack>

        <HStack spacing={2}>
          <Text fontSize="xs" color="gray.600" fontFamily="mono" display={{ base: "none", md: "block" }}>
            FastAPI · MongoDB · Redis
          </Text>
          <IconButton
            as={Link}
            href="https://github.com"
            isExternal
            icon={<FiGithub size={16} />}
            variant="ghost"
            size="sm"
            color="gray.500"
            aria-label="GitHub"
          />
        </HStack>
      </Flex>
    </Box>
  );
}
