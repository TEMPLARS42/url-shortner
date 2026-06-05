import { useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  SimpleGrid,
  Box,
  Text,
  HStack,
  VStack,
  Spinner,
  Center,
  Divider,
  Progress,
  Badge,
} from "@chakra-ui/react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useAnalytics } from "../hooks/useAnalytics";

const DEVICE_COLORS = { desktop: "#00c4f5", mobile: "#a855f7", tablet: "#22c55e", unknown: "#475569" };
const CHART_GRID = "#1a2a40";
const TICK_COLOR = "#475569";

function MiniStat({ label, value, accent }) {
  return (
    <Box
      bg="rgba(6,9,18,0.6)"
      border="1px solid #1a2a40"
      borderRadius="lg"
      p={3}
      flex={1}
      textAlign="center"
    >
      <Text fontSize="xl" fontFamily="heading" fontWeight="800" color={accent}>
        {value ?? 0}
      </Text>
      <Text fontSize="xs" color="gray.600" mt={0.5}>{label}</Text>
    </Box>
  );
}

function CustomTooltipLine({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <Box bg="#0d1526" border="1px solid #1e2d45" borderRadius="md" px={3} py={2} fontSize="xs">
      <Text color="gray.500" mb={0.5}>{label}</Text>
      <Text color="brand.400" fontFamily="mono" fontWeight="600">{payload[0].value} clicks</Text>
    </Box>
  );
}

export default function AnalyticsModal({ isOpen, onClose, shortCode, shortUrl }) {
  const { data, loading, error, fetchAnalytics, reset } = useAnalytics();

  useEffect(() => {
    if (isOpen && shortCode) {
      fetchAnalytics(shortCode);
    }
    return () => {
      if (!isOpen) reset();
    };
  }, [isOpen, shortCode]);

  const deviceData = data
    ? Object.entries(data.device_breakdown).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="3xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent maxH="85vh">
        <ModalHeader pb={2}>
          <Text fontFamily="heading" fontWeight="700" fontSize="lg">Analytics</Text>
          <Text fontFamily="mono" fontSize="xs" color="brand.500" fontWeight="400" mt={0.5}>
            {shortUrl}
          </Text>
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody pb={6}>
          {loading && (
            <Center py={12}>
              <VStack spacing={3}>
                <Spinner color="brand.500" size="lg" />
                <Text fontSize="sm" color="gray.600" fontFamily="mono">Loading analytics...</Text>
              </VStack>
            </Center>
          )}

          {error && (
            <Center py={8}>
              <Text color="red.400" fontSize="sm">{error}</Text>
            </Center>
          )}

          {data && !loading && (
            <VStack spacing={6} align="stretch">
              <HStack spacing={3}>
                <MiniStat label="Total Clicks" value={data.total_clicks} accent="#00c4f5" />
                <MiniStat label="Unique Visitors" value={data.unique_clicks} accent="#a855f7" />
                <MiniStat
                  label="Return Rate"
                  value={
                    data.unique_clicks > 0
                      ? `${Math.round(((data.total_clicks - data.unique_clicks) / data.total_clicks) * 100)}%`
                      : "0%"
                  }
                  accent="#22c55e"
                />
              </HStack>

              <Box
                bg="rgba(6,9,18,0.6)"
                border="1px solid #1a2a40"
                borderRadius="xl"
                p={4}
              >
                <Text fontSize="xs" color="gray.500" fontFamily="mono" fontWeight="600" mb={4} letterSpacing="0.06em">
                  CLICKS OVER TIME (30 DAYS)
                </Text>
                {data.clicks_by_day.length === 0 ? (
                  <Center py={8}>
                    <Text fontSize="sm" color="gray.700">No click data yet</Text>
                  </Center>
                ) : (
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={data.clicks_by_day} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#00c4f5" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: TICK_COLOR, fontSize: 10, fontFamily: "JetBrains Mono" }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => v.slice(5)}
                      />
                      <YAxis
                        tick={{ fill: TICK_COLOR, fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<CustomTooltipLine />} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="url(#lineGrad)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: "#00c4f5", strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </Box>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Box
                  bg="rgba(6,9,18,0.6)"
                  border="1px solid #1a2a40"
                  borderRadius="xl"
                  p={4}
                >
                  <Text fontSize="xs" color="gray.500" fontFamily="mono" fontWeight="600" mb={4} letterSpacing="0.06em">
                    TOP REFERRERS
                  </Text>
                  {data.top_referrers.length === 0 ? (
                    <Text fontSize="sm" color="gray.700">No referrer data</Text>
                  ) : (
                    <VStack spacing={3} align="stretch">
                      {data.top_referrers.map((r, i) => {
                        const max = data.top_referrers[0].count;
                        return (
                          <Box key={i}>
                            <HStack justify="space-between" mb={1}>
                              <Text fontSize="xs" color="gray.400" noOfLines={1} maxW="75%">
                                {r.referrer}
                              </Text>
                              <Text fontSize="xs" color="brand.500" fontFamily="mono" fontWeight="600">
                                {r.count}
                              </Text>
                            </HStack>
                            <Progress
                              value={(r.count / max) * 100}
                              size="xs"
                              borderRadius="full"
                              bg="#1a2a40"
                              sx={{ "& > div": { background: "linear-gradient(90deg, #00c4f5, #a855f7)" } }}
                            />
                          </Box>
                        );
                      })}
                    </VStack>
                  )}
                </Box>

                <Box
                  bg="rgba(6,9,18,0.6)"
                  border="1px solid #1a2a40"
                  borderRadius="xl"
                  p={4}
                >
                  <Text fontSize="xs" color="gray.500" fontFamily="mono" fontWeight="600" mb={4} letterSpacing="0.06em">
                    DEVICE BREAKDOWN
                  </Text>
                  {deviceData.length === 0 ? (
                    <Text fontSize="sm" color="gray.700">No device data</Text>
                  ) : (
                    <HStack spacing={4} align="center" justify="space-between">
                      <PieChart width={100} height={100}>
                        <Pie
                          data={deviceData}
                          cx={45}
                          cy={45}
                          innerRadius={28}
                          outerRadius={45}
                          dataKey="value"
                          strokeWidth={0}
                        >
                          {deviceData.map((entry, i) => (
                            <Cell key={i} fill={DEVICE_COLORS[entry.name] || "#475569"} />
                          ))}
                        </Pie>
                      </PieChart>
                      <VStack align="flex-start" spacing={2} flex={1}>
                        {deviceData.map((d, i) => (
                          <HStack key={i} spacing={2} w="full" justify="space-between">
                            <HStack spacing={2}>
                              <Box
                                w={2}
                                h={2}
                                borderRadius="full"
                                bg={DEVICE_COLORS[d.name] || "#475569"}
                              />
                              <Text fontSize="xs" color="gray.400" textTransform="capitalize">
                                {d.name}
                              </Text>
                            </HStack>
                            <Text fontSize="xs" color="gray.300" fontFamily="mono">{d.value}</Text>
                          </HStack>
                        ))}
                      </VStack>
                    </HStack>
                  )}
                </Box>
              </SimpleGrid>

              {data.top_countries.length > 0 && (
                <Box
                  bg="rgba(6,9,18,0.6)"
                  border="1px solid #1a2a40"
                  borderRadius="xl"
                  p={4}
                >
                  <Text fontSize="xs" color="gray.500" fontFamily="mono" fontWeight="600" mb={4} letterSpacing="0.06em">
                    TOP COUNTRIES
                  </Text>
                  <HStack spacing={2} flexWrap="wrap">
                    {data.top_countries.map((c, i) => (
                      <Badge
                        key={i}
                        fontFamily="mono"
                        fontSize="xs"
                        px={2.5}
                        py={1}
                        bg="rgba(255,255,255,0.04)"
                        color="gray.300"
                        border="1px solid #1e2d45"
                        borderRadius="lg"
                      >
                        {c.country} · {c.count}
                      </Badge>
                    ))}
                  </HStack>
                </Box>
              )}
            </VStack>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
