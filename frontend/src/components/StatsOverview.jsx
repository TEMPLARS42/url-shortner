import { SimpleGrid, Box, Text, Stat, StatNumber, StatLabel, HStack, Icon } from "@chakra-ui/react";
import { FiLink, FiActivity, FiZap } from "react-icons/fi";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

function StatCard({ icon, label, value, color, delay }) {
  return (
    <MotionBox
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Box
        bg="rgba(13,21,38,0.8)"
        border="1px solid #1e2d45"
        borderRadius="xl"
        p={5}
        position="relative"
        overflow="hidden"
        _hover={{
          borderColor: color,
          boxShadow: `0 0 20px ${color}22`,
        }}
        transition="all 0.2s"
      >
        <Box
          position="absolute"
          top={0}
          right={0}
          w="80px"
          h="80px"
          borderRadius="full"
          bg={`${color}08`}
          transform="translate(20px, -20px)"
        />
        <HStack spacing={3} mb={3}>
          <Box
            w={8}
            h={8}
            borderRadius="lg"
            bg={`${color}14`}
            border={`1px solid ${color}30`}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Icon as={icon} color={color} boxSize={4} />
          </Box>
          <Text fontSize="xs" color="gray.500" fontWeight="500" letterSpacing="0.05em" textTransform="uppercase">
            {label}
          </Text>
        </HStack>
        <Text fontSize="3xl" fontFamily="heading" fontWeight="800" color="gray.100" letterSpacing="-0.02em">
          {value ?? "—"}
        </Text>
      </Box>
    </MotionBox>
  );
}

export default function StatsOverview({ stats }) {
  return (
    <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={4}>
      <StatCard icon={FiLink} label="Total Links" value={stats?.total_urls} color="#00c4f5" delay={0} />
      <StatCard icon={FiZap} label="Active Links" value={stats?.active_urls} color="#a855f7" delay={0.08} />
      <StatCard icon={FiActivity} label="Total Clicks" value={stats?.total_clicks} color="#22c55e" delay={0.16} />
    </SimpleGrid>
  );
}
