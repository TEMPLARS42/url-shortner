import { useState } from "react";
import {
  Box,
  VStack,
  HStack,
  Input,
  Button,
  Text,
  Collapse,
  Select,
  InputGroup,
  InputLeftAddon,
  useToast,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Badge,
  Tooltip,
  useClipboard,
  IconButton,
  Divider,
} from "@chakra-ui/react";
import { FiLink, FiChevronDown, FiChevronUp, FiCopy, FiCheck, FiExternalLink } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

const MotionBox = motion(Box);

export default function UrlShortener({ onCreate }) {
  const toast = useToast();
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [title, setTitle] = useState("");
  const [expiresIn, setExpiresIn] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [urlError, setUrlError] = useState("");

  const { hasCopied, onCopy } = useClipboard(result?.short_url || "");

  const validate = () => {
    if (!url.trim()) {
      setUrlError("URL is required");
      return false;
    }
    setUrlError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        original_url: url.trim(),
        ...(customCode && { custom_code: customCode.trim() }),
        ...(title && { title: title.trim() }),
        ...(expiresIn && { expires_in_days: parseInt(expiresIn) }),
      };
      const created = await onCreate(payload);
      setResult(created);
      setUrl("");
      setCustomCode("");
      setTitle("");
      setExpiresIn("");
      setShowAdvanced(false);
      toast({
        title: "Link shortened!",
        status: "success",
        duration: 2000,
        isClosable: true,
        position: "top-right",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 4000,
        isClosable: true,
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionBox
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Box
        bg="rgba(13,21,38,0.9)"
        border="1px solid #1e2d45"
        borderRadius="2xl"
        p={{ base: 6, md: 8 }}
        position="relative"
        overflow="hidden"
        boxShadow="0 0 60px rgba(0,0,0,0.5)"
      >
        <Box
          position="absolute"
          top={0}
          left="50%"
          transform="translateX(-50%)"
          w="60%"
          h="1px"
          bg="linear-gradient(90deg, transparent, rgba(0,196,245,0.5), transparent)"
        />

        <VStack spacing={6} align="stretch">
          <Box>
            <Text
              fontFamily="heading"
              fontSize={{ base: "2xl", md: "3xl" }}
              fontWeight="800"
              letterSpacing="-0.03em"
              lineHeight="1.1"
              mb={2}
            >
              Shorten any{" "}
              <Text as="span" bgGradient="linear(to-r, brand.400, purple.400)" bgClip="text">
                URL instantly
              </Text>
            </Text>
            <Text fontSize="sm" color="gray.500" fontFamily="body">
              Paste a long URL, get a clean shareable link with full analytics.
            </Text>
          </Box>

          <form onSubmit={handleSubmit}>
            <VStack spacing={4} align="stretch">
              <FormControl isInvalid={!!urlError}>
                <InputGroup size="lg">
                  <InputLeftAddon
                    bg="rgba(0,196,245,0.06)"
                    border="1px solid #1e2d45"
                    borderRight="none"
                    borderRadius="xl 0 0 xl"
                    px={4}
                  >
                    <FiLink color="#00c4f5" size={18} />
                  </InputLeftAddon>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://your-very-long-url.com/path/to/something"
                    size="lg"
                    borderRadius="0 xl xl 0"
                    fontFamily="mono"
                    fontSize="sm"
                    _placeholder={{ color: "gray.600", fontFamily: "body" }}
                  />
                </InputGroup>
                <FormErrorMessage fontSize="xs">{urlError}</FormErrorMessage>
              </FormControl>

              <HStack justify="space-between" align="center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAdvanced((v) => !v)}
                  leftIcon={showAdvanced ? <FiChevronUp /> : <FiChevronDown />}
                  color="gray.500"
                  fontSize="xs"
                  fontFamily="mono"
                  px={2}
                >
                  Advanced options
                </Button>
                <Button
                  type="submit"
                  variant="solid"
                  size="md"
                  isLoading={loading}
                  loadingText="Shortening..."
                  px={8}
                  borderRadius="xl"
                  fontFamily="heading"
                  fontWeight="700"
                  fontSize="sm"
                  letterSpacing="0.02em"
                >
                  Shorten →
                </Button>
              </HStack>

              <Collapse in={showAdvanced} animateOpacity>
                <Box
                  bg="rgba(6,9,18,0.6)"
                  border="1px solid #1a2a40"
                  borderRadius="xl"
                  p={4}
                  mt={1}
                >
                  <VStack spacing={4} align="stretch">
                    <HStack spacing={4} flexDirection={{ base: "column", sm: "row" }}>
                      <FormControl flex={1}>
                        <FormLabel fontSize="xs" color="gray.500" fontFamily="mono" mb={1}>
                          Custom code
                        </FormLabel>
                        <InputGroup size="sm">
                          <InputLeftAddon
                            bg="rgba(0,196,245,0.06)"
                            border="1px solid #1e2d45"
                            borderRight="none"
                            fontSize="xs"
                            color="gray.500"
                            fontFamily="mono"
                          >
                            snip/
                          </InputLeftAddon>
                          <Input
                            value={customCode}
                            onChange={(e) => setCustomCode(e.target.value)}
                            placeholder="my-link"
                            size="sm"
                            fontFamily="mono"
                            pattern="[a-zA-Z0-9_-]+"
                          />
                        </InputGroup>
                      </FormControl>

                      <FormControl flex={1}>
                        <FormLabel fontSize="xs" color="gray.500" fontFamily="mono" mb={1}>
                          Expiry
                        </FormLabel>
                        <Select
                          value={expiresIn}
                          onChange={(e) => setExpiresIn(e.target.value)}
                          size="sm"
                          fontSize="sm"
                        >
                          <option value="">Never</option>
                          <option value="1">1 day</option>
                          <option value="7">7 days</option>
                          <option value="30">30 days</option>
                          <option value="90">90 days</option>
                          <option value="365">1 year</option>
                        </Select>
                      </FormControl>
                    </HStack>

                    <FormControl>
                      <FormLabel fontSize="xs" color="gray.500" fontFamily="mono" mb={1}>
                        Title (optional)
                      </FormLabel>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="My link title"
                        size="sm"
                      />
                    </FormControl>
                  </VStack>
                </Box>
              </Collapse>
            </VStack>
          </form>

          <AnimatePresence>
            {result && (
              <MotionBox
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Divider borderColor="#1a2a40" mb={4} />
                <Box
                  bg="rgba(0,196,245,0.04)"
                  border="1px solid rgba(0,196,245,0.2)"
                  borderRadius="xl"
                  p={4}
                >
                  <HStack justify="space-between" mb={2}>
                    <Text fontSize="xs" color="brand.600" fontFamily="mono" fontWeight="600" letterSpacing="0.05em">
                      ✓ SHORTENED
                    </Text>
                    <Badge variant="code">{result.click_count} clicks</Badge>
                  </HStack>
                  <HStack justify="space-between" align="center" gap={2}>
                    <Text
                      fontFamily="mono"
                      fontSize="md"
                      fontWeight="600"
                      color="brand.300"
                      letterSpacing="0.02em"
                      wordBreak="break-all"
                    >
                      {result.short_url}
                    </Text>
                    <HStack spacing={1} flexShrink={0}>
                      <Tooltip label={hasCopied ? "Copied!" : "Copy"}>
                        <IconButton
                          icon={hasCopied ? <FiCheck /> : <FiCopy />}
                          onClick={onCopy}
                          size="sm"
                          variant={hasCopied ? "solid" : "brand"}
                          aria-label="Copy"
                        />
                      </Tooltip>
                      <Tooltip label="Open link">
                        <IconButton
                          as="a"
                          href={result.short_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          icon={<FiExternalLink />}
                          size="sm"
                          variant="ghost"
                          aria-label="Open"
                        />
                      </Tooltip>
                    </HStack>
                  </HStack>
                  {result.title && (
                    <Text fontSize="xs" color="gray.600" mt={1}>{result.title}</Text>
                  )}
                </Box>
              </MotionBox>
            )}
          </AnimatePresence>
        </VStack>
      </Box>
    </MotionBox>
  );
}
