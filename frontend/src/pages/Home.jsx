import { useEffect } from "react";
import {
  Box,
  Container,
  VStack,
  Divider,
  Text,
  HStack,
  useToast,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useUrls } from "../hooks/useUrls";
import StatsOverview from "../components/StatsOverview";
import UrlShortener from "../components/UrlShortener";
import UrlList from "../components/UrlList";
import { urlsApi } from "../api/client";
import { useState } from "react";

const MotionBox = motion(Box);

export default function Home() {
  const toast = useToast();
  const { urls, loading, error, fetchUrls, createUrl, removeUrl } = useUrls();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchUrls();
    urlsApi.stats().then(setStats).catch(() => {});
  }, []);

  const handleCreate = async (payload) => {
    const result = await createUrl(payload);
    urlsApi.stats().then(setStats).catch(() => {});
    return result;
  };

  const handleDelete = async (shortCode) => {
    try {
      await removeUrl(shortCode);
      urlsApi.stats().then(setStats).catch(() => {});
      toast({
        title: "Link removed",
        status: "info",
        duration: 2000,
        isClosable: true,
        position: "top-right",
      });
    } catch (err) {
      toast({
        title: "Error removing link",
        description: err.message,
        status: "error",
        duration: 4000,
        isClosable: true,
        position: "top-right",
      });
    }
  };

  return (
    <Container maxW="860px" px={{ base: 4, md: 8 }} py={{ base: 8, md: 12 }}>
      <VStack spacing={8} align="stretch">
        <MotionBox
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <StatsOverview stats={stats} />
        </MotionBox>

        <UrlShortener onCreate={handleCreate} />

        <Box>
          <HStack mb={5} justify="space-between" align="center">
            <HStack spacing={3}>
              <Box w={1} h={5} borderRadius="full" bg="linear-gradient(to-b, #00c4f5, #a855f7)" />
              <Text
                fontFamily="heading"
                fontWeight="700"
                fontSize="lg"
                letterSpacing="-0.02em"
              >
                Your Links
              </Text>
            </HStack>
            <Text fontSize="xs" color="gray.700" fontFamily="mono">
              {urls.length} total
            </Text>
          </HStack>

          {error && (
            <Box
              bg="rgba(239,68,68,0.06)"
              border="1px solid rgba(239,68,68,0.2)"
              borderRadius="xl"
              p={4}
              mb={4}
            >
              <Text fontSize="sm" color="red.400">{error}</Text>
            </Box>
          )}

          <UrlList urls={urls} loading={loading} onDelete={handleDelete} />
        </Box>

        <Divider borderColor="#1a2a40" />

        <HStack justify="center" spacing={4} pb={4}>
          <Text fontSize="xs" color="gray.800" fontFamily="mono">
            FastAPI · MongoDB · Redis · React · Chakra UI
          </Text>
        </HStack>
      </VStack>
    </Container>
  );
}
