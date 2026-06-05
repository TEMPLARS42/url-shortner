import {
  Box,
  HStack,
  VStack,
  Text,
  Badge,
  IconButton,
  Tooltip,
  useClipboard,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Center,
} from "@chakra-ui/react";
import { FiCopy, FiCheck, FiTrash2, FiBarChart2, FiExternalLink } from "react-icons/fi";
import { MdQrCode2 } from "react-icons/md";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";
import AnalyticsModal from "./AnalyticsModal";

const MotionBox = motion(Box);

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function truncate(str, max = 55) {
  return str.length > max ? str.slice(0, max) + "…" : str;
}

export default function UrlCard({ url, onDelete }) {
  const { hasCopied, onCopy } = useClipboard(url.short_url);
  const { isOpen: isQrOpen, onOpen: onQrOpen, onClose: onQrClose } = useDisclosure();
  const { isOpen: isAnalyticsOpen, onOpen: onAnalyticsOpen, onClose: onAnalyticsClose } = useDisclosure();

  return (
    <>
      <MotionBox
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.25 }}
        whileHover={{ y: -1 }}
      >
        <Box
          bg="rgba(13,21,38,0.8)"
          border="1px solid #1e2d45"
          borderRadius="xl"
          p={4}
          position="relative"
          overflow="hidden"
          role="group"
          _hover={{
            borderColor: "rgba(0,196,245,0.3)",
            boxShadow: "0 0 24px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,196,245,0.05)",
          }}
          transition="all 0.2s ease"
        >
          <Box
            position="absolute"
            left={0}
            top={0}
            bottom={0}
            w="3px"
            bg={url.is_active ? "linear-gradient(to-b, #00c4f5, #a855f7)" : "#334155"}
            borderRadius="full"
            opacity={url.is_active ? 1 : 0.4}
          />

          <HStack justify="space-between" align="flex-start" pl={3}>
            <VStack align="flex-start" spacing={1} flex={1} minW={0}>
              {url.title && (
                <Text fontSize="xs" color="gray.500" fontWeight="500" noOfLines={1}>
                  {url.title}
                </Text>
              )}
              <HStack spacing={2} flexWrap="wrap">
                <Text
                  fontFamily="mono"
                  fontWeight="600"
                  fontSize="sm"
                  color="brand.400"
                  letterSpacing="0.02em"
                  flexShrink={0}
                >
                  {url.short_url.replace(/^https?:\/\/localhost:\d+\//, "")}
                </Text>
                <Badge
                  fontFamily="mono"
                  fontSize="9px"
                  px={1.5}
                  py={0.5}
                  bg={url.is_active ? "rgba(34,197,94,0.1)" : "rgba(100,116,139,0.1)"}
                  color={url.is_active ? "green.400" : "gray.500"}
                  border={`1px solid ${url.is_active ? "rgba(34,197,94,0.2)" : "rgba(100,116,139,0.2)"}`}
                  borderRadius="md"
                  letterSpacing="0.05em"
                >
                  {url.is_active ? "active" : "off"}
                </Badge>
              </HStack>
              <Tooltip label={url.original_url} placement="bottom-start" openDelay={300}>
                <Text fontSize="xs" color="gray.600" fontFamily="mono" noOfLines={1} cursor="default">
                  {truncate(url.original_url)}
                </Text>
              </Tooltip>
              <HStack spacing={3} mt={0.5}>
                <Text fontSize="xs" color="gray.700">{formatDate(url.created_at)}</Text>
                <Text fontSize="xs" color="gray.700">·</Text>
                <HStack spacing={1}>
                  <Box w={1.5} h={1.5} borderRadius="full" bg="brand.500" />
                  <Text fontSize="xs" color="brand.600" fontFamily="mono" fontWeight="600">
                    {url.click_count} clicks
                  </Text>
                </HStack>
                {url.expires_at && (
                  <>
                    <Text fontSize="xs" color="gray.700">·</Text>
                    <Text fontSize="xs" color="orange.600">
                      exp. {formatDate(url.expires_at)}
                    </Text>
                  </>
                )}
              </HStack>
            </VStack>

            <HStack spacing={1} flexShrink={0} opacity={0.4} _groupHover={{ opacity: 1 }} transition="opacity 0.2s">
              <Tooltip label={hasCopied ? "Copied!" : "Copy link"}>
                <IconButton
                  icon={hasCopied ? <FiCheck size={14} /> : <FiCopy size={14} />}
                  onClick={onCopy}
                  size="xs"
                  variant={hasCopied ? "solid" : "ghost"}
                  color={hasCopied ? undefined : "gray.400"}
                  aria-label="Copy"
                />
              </Tooltip>
              <Tooltip label="Open link">
                <IconButton
                  as="a"
                  href={url.short_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<FiExternalLink size={14} />}
                  size="xs"
                  variant="ghost"
                  color="gray.400"
                  aria-label="Open"
                />
              </Tooltip>
              <Tooltip label="QR Code">
                <IconButton
                  icon={<MdQrCode2 size={14} />}
                  onClick={onQrOpen}
                  size="xs"
                  variant="ghost"
                  color="gray.400"
                  aria-label="QR"
                />
              </Tooltip>
              <Tooltip label="Analytics">
                <IconButton
                  icon={<FiBarChart2 size={14} />}
                  onClick={onAnalyticsOpen}
                  size="xs"
                  variant="ghost"
                  color="gray.400"
                  aria-label="Analytics"
                />
              </Tooltip>
              <Tooltip label="Delete">
                <IconButton
                  icon={<FiTrash2 size={14} />}
                  onClick={() => onDelete(url.short_code)}
                  size="xs"
                  variant="ghost"
                  color="red.700"
                  _hover={{ color: "red.400", bg: "rgba(239,68,68,0.08)" }}
                  aria-label="Delete"
                />
              </Tooltip>
            </HStack>
          </HStack>
        </Box>
      </MotionBox>

      <Modal isOpen={isQrOpen} onClose={onQrClose} isCentered size="xs">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader fontFamily="heading" fontSize="md">QR Code</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Center flexDirection="column" gap={4}>
              <Box
                p={4}
                bg="#060912"
                borderRadius="xl"
                border="1px solid #1e2d45"
                boxShadow="0 0 40px rgba(0,196,245,0.1)"
              >
                <QRCodeSVG
                  value={url.short_url}
                  size={180}
                  bgColor="#060912"
                  fgColor="#00c4f5"
                  level="M"
                />
              </Box>
              <Text fontFamily="mono" fontSize="xs" color="brand.500" textAlign="center">
                {url.short_url}
              </Text>
            </Center>
          </ModalBody>
        </ModalContent>
      </Modal>

      <AnalyticsModal
        isOpen={isAnalyticsOpen}
        onClose={onAnalyticsClose}
        shortCode={url.short_code}
        shortUrl={url.short_url}
      />
    </>
  );
}
