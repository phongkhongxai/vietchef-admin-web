import { format, startOfMonth, endOfMonth } from 'date-fns';
import {
  Box,
  Icon,
  Select,
  SimpleGrid,
  useColorModeValue,
} from '@chakra-ui/react';
import Mini from 'components/card/Mini';
import MiniStatistics from 'components/card/MiniStatistics';
import IconBox from 'components/icons/IconBox';
import useAxios from 'config/AXIOS_API';
import React, { useEffect, useState } from 'react';
import {
  MdAddTask,
  MdAttachMoney,
  MdDiscount,
} from 'react-icons/md';
import { PiChefHatLight, PiHandDeposit, PiHandWithdraw } from 'react-icons/pi';
import { FaUser, FaUsers } from 'react-icons/fa';
import ChartCard from './components/ChartCard';

// Generate dynamic months for multiple years
const generateMonths = () => {
  const months = [];
  const today = new Date();
  const years = Array.from({ length: Math.max(1, today.getFullYear() - 2023) }, (_, index) => 2024 + index);
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  years.forEach((year) => {
    monthNames.forEach((month, index) => {
      if (year === today.getFullYear() && index > today.getMonth()) return;
      const monthValue = `${year}-${String(index + 1).padStart(2, '0')}`;
      months.push({
        label: `${month} ${year}`,
        value: monthValue,
      });
    });
  });

  return months;
};

const months = generateMonths();

export default function UserReports() {
  const brandColor = useColorModeValue('brand.500', 'white');
  const boxBg = useColorModeValue('secondaryGray.300', 'whiteAlpha.100');
  const [allData, setAllData] = useState({});
  const [analyticsTrend, setAnalyticsTrend] = useState({});
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [overviewState, setOverviewState] = useState('loading');
  const [trendState, setTrendState] = useState('loading');
  const axiosInstance = useAxios();

  useEffect(() => {
    const controller = new AbortController();
    setOverviewState("loading");
    axiosInstance.get("/admin/statistics/overview", { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) { setAllData(data); setOverviewState("ready"); } })
      .catch(() => { if (!controller.signal.aborted) setOverviewState("error"); });
    return () => controller.abort();
  }, [axiosInstance]);

  useEffect(() => {
    const controller = new AbortController();
    const [year, month] = selectedMonth.split("-").map(Number);
    const monthDate = new Date(year, month - 1, 1);
    const params = { startDate: format(startOfMonth(monthDate), "yyyy-MM-dd"), endDate: format(endOfMonth(monthDate), "yyyy-MM-dd") };
    setTrendState("loading");
    setAnalyticsTrend({});
    axiosInstance.get("/admin/analytics/trends", { params, signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setAnalyticsTrend(data);
        setTrendState(Object.values(data).some(series => Array.isArray(series) && series.length) ? "ready" : "empty");
      })
      .catch(() => { if (!controller.signal.aborted) setTrendState("error"); });
    return () => controller.abort();
  }, [axiosInstance, selectedMonth]);

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
      {overviewState === "loading" && <Box role="status">Loading overview…</Box>}
      {overviewState === "error" && <Box role="alert">Could not load the overview.</Box>}
      {trendState === "loading" && <Box role="status">Loading trends…</Box>}
      {trendState === "error" && <Box role="alert">Could not load trends.</Box>}
      {trendState === "empty" && <Box role="status">No trends for this month.</Box>}
      <SimpleGrid
        columns={{ base: 1, md: 2, lg: 3, '2xl': 3 }}
        gap="20px"
        mb="20px"
      >
        <Mini
          name="Total Users"
          value={allData.totalUsers}
          name1="Chefs"
          value1={allData.totalChefs}
          name2="Customers"
          value2={allData.totalCustomers}
          startContent={
            <IconBox
              w="30px"
              h="30px"
              bg={boxBg}
              icon={<Icon w="20px" h="20px" as={FaUsers} color={brandColor} />}
            />
          }
          startContent1={
            <IconBox
              w="30px"
              h="30px"
              bg={boxBg}
              icon={<Icon w="20px" h="20px" as={PiChefHatLight} color={brandColor} />}
            />
          }
          startContent2={
            <IconBox
              w="30px"
              h="30px"
              bg={boxBg}
              icon={<Icon w="20px" h="20px" as={FaUser} color={brandColor} />}
            />
          }
        />
        <MiniStatistics
          startContent={
            <IconBox
              w="56px"
              h="56px"
              bg={boxBg}
              icon={<Icon w="32px" h="32px" as={MdAttachMoney} color={brandColor} />}
            />
          }
          name="Total Revenue"
          value={allData.totalRevenue}
        />
        <MiniStatistics
          startContent={
            <IconBox
              w="56px"
              h="56px"
              bg={boxBg}
              icon={<Icon w="32px" h="32px" as={MdAttachMoney} color={brandColor} />}
            />
          }
          name="Total Paid to Chefs"
          value={allData.totalPayouts}
        />
        <MiniStatistics
          startContent={
            <IconBox
              w="56px"
              h="56px"
              bg={boxBg}
              icon={<Icon w="32px" h="32px" as={MdAttachMoney} color={brandColor} />}
            />
          }
          name="System Commission"
          value={allData.systemCommission}
        />
        <MiniStatistics
          startContent={
            <IconBox
              w="56px"
              h="56px"
              bg="linear-gradient(90deg, #4481EB 0%, #04BEFE 100%)"
              icon={<Icon w="28px" h="28px" as={MdAddTask} color="white" />}
            />
          }
          name="Completed Bookings"
          value={allData.completedBookings}
        />
        <Mini
          name="Total Discount"
          name1="Total Deposit"
          name2="Total Payout"
          value={allData.totalDiscount}
          value1={allData.totalDeposit}
          value2={allData.totalPayout}
          startContent={
            <IconBox
              w="30px"
              h="30px"
              bg={boxBg}
              icon={<Icon w="20px" h="20px" as={MdDiscount} color={brandColor} />}
            />
          }
          startContent1={
            <IconBox
              w="30px"
              h="30px"
              bg={boxBg}
              icon={<Icon w="20px" h="20px" as={PiHandDeposit} color={brandColor} />}
            />
          }
          startContent2={
            <IconBox
              w="30px"
              h="30px"
              bg={boxBg}
              icon={<Icon w="20px" h="20px" as={PiHandWithdraw} color={brandColor} />}
            />
          }
        />
      </SimpleGrid>
      {/* Month Selector */}
      <Box mb="20px">
        <Select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          w={{ base: '100%', md: '200px' }}
        >
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </Select>
      </Box>
      {/* Charts */}
      <SimpleGrid columns={{ base: 1, md: 2, xl: 2 }} gap="20px" mb="20px">
        <ChartCard
          title="Revenue Over Time"
          data={analyticsTrend.revenueChart || []}
        />
        <ChartCard
          title="Total Bookings Over Time"
          data={analyticsTrend.bookingChart || []}
        />
      </SimpleGrid>
      <SimpleGrid columns={{ base: 1, md: 2, xl: 2 }} gap="20px" mb="20px">
        <ChartCard
          title="New Users Over Time"
          data={analyticsTrend.userGrowthChart || []}
        />
        <ChartCard title="Payment" data={analyticsTrend.paymentChart || []} />
      </SimpleGrid>
    </Box>
  );
}