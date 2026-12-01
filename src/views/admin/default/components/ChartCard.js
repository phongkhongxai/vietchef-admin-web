import React from 'react';
import { Box, Text, useColorModeValue } from '@chakra-ui/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { color } from 'framer-motion';

export default function ChartCard({
  title,
  data,
  dataKeys = [],
  colors = [],
  defaultDataKey,
  defaultColor = '#3182ce',
}) {
  const bg = useColorModeValue('white', 'gray.900');

  // Default configuration for single-line charts
  const defaultLine = {
    dataKey: defaultDataKey,
    color: defaultColor,
    name: defaultDataKey || 'Value',
  };

  // Configuration for multi-line and single-line charts
  const lineConfigs = {
    'Revenue Over Time': [
      { dataKey: 'revenue', name: 'Revenue', color: '#38A169' },
      { dataKey: 'commission', name: 'Commission', color: '#DD6B20' },
    ],
    Payment: [
      { dataKey: 'totalDeposit', name: 'Total Deposit', color: '#805AD5' },
      { dataKey: 'totalPayout', name: 'Total Payout', color: '#D53F8C' },
    ],
    'Total Bookings Over Time': [
      { dataKey: 'totalBookings', name: 'Total Bookings', color: '#2B6CB0' }, // Orange
      { dataKey: 'completedBookings', name: 'Completed', color: '#38A169' }, // Green
      { dataKey: 'canceledBookings', name: 'Canceled', color: '#E53E3E' }, // Red
    ],
    'New Users Over Time': [
      { dataKey: 'newChefs', name: 'New Chefs', color: '#805AD5' }, // Purple
      { dataKey: 'newCustomers', name: 'New Customers', color: '#ECC94B' }, // Yellow
    ],
  };

  // Determine lines to render
  const lines =
    lineConfigs[title] ||
    (dataKeys.length > 0
      ? dataKeys.map((key, index) => ({
          dataKey: key,
          name: key,
          color: colors[index] || defaultColor,
        }))
      : [defaultLine]);

  return (
    <Box
      p="6"
      borderRadius="xl"
      bg={bg}
      boxShadow="lg"
      overflowX="auto"
      w="full"
    >
      <Text fontSize="xl" fontWeight="bold" mb="4">
        {title}
      </Text>
      <Box minW="600px">
        <LineChart
          width={600}
          height={250}
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          {lines.map((line, index) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              name={line.name}
              stroke={line.color}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </Box>
    </Box>
  );
}
