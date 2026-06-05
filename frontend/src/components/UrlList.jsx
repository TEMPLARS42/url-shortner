import {
  Box,
  VStack,
  HStack,
  Text,
  Spinner,
  Center,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Button,
} from "@chakra-ui/react";
import { FiSearch } from "react-icons/fi";
import { AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import UrlCard from "./UrlCard";

export default function UrlList({ urls, loading, onDelete }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const filtered = useMemo(() => {
    let result = urls;
    if (filter === "active") result = result.filter((u) => u.is_active);
    if (filter === "inactive") result = result.filter((u) => !u.is_active);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.short_code.toLowerCase().includes(q) ||
          u.original_url.toLowerCase().includes(q) ||
          (u.title || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [urls, filter, search]);

  const paginated = filtered.slice(0, page * PER_PAGE);
  const hasMore = paginated.length < filtered.length;

  if (loading) {
    return (
      <Center py={16}>
        <VStack spacing={3}>
          <Spinner color="brand.500" size="lg" thickness="2px" />
          <Text fontSize="sm" color="gray.600" fontFamily="mono">Fetching links...</Text>
        </VStack>
      </Center>
    );
  }

  return (
    <VStack spacing={4} align="stretch">
      <HStack spacing={3} flexDirection={{ base: "column", sm: "row" }}>
        <InputGroup size="sm" flex={1}>
          <InputLeftElement pointerEvents="none">
            <FiSearch color="#475569" size={14} />
          </InputLeftElement>
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search links..."
            fontFamily="mono"
            fontSize="xs"
          />
        </InputGroup>
        <Select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          size="sm"
          w={{ base: "full", sm: "140px" }}
          fontSize="xs"
          fontFamily="mono"
        >
          <option value="all">All links</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </HStack>

      {filtered.length === 0 ? (
        <Center py={12} flexDirection="column" gap={3}>
          <Text fontSize="2xl">🔗</Text>
          <Text fontSize="sm" color="gray.600">
            {urls.length === 0 ? "No links yet. Shorten your first URL above." : "No links match your search."}
          </Text>
        </Center>
      ) : (
        <>
          <HStack justify="space-between">
            <Text fontSize="xs" color="gray.700" fontFamily="mono">
              {filtered.length} link{filtered.length !== 1 ? "s" : ""}
            </Text>
          </HStack>

          <AnimatePresence mode="popLayout">
            {paginated.map((url) => (
              <UrlCard key={url.id} url={url} onDelete={onDelete} />
            ))}
          </AnimatePresence>

          {hasMore && (
            <Center pt={2}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                color="gray.500"
                fontSize="xs"
                fontFamily="mono"
              >
                Load more ({filtered.length - paginated.length} remaining)
              </Button>
            </Center>
          )}
        </>
      )}
    </VStack>
  );
}
