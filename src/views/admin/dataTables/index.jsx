import { Box, Text } from '@chakra-ui/react';
import { Routes, Route, useLocation } from 'react-router-dom';
import UserTable from 'views/admin/dataTables/components/UserTable';
import FoodTypeTable from 'views/admin/dataTables/components/FoodTypeTable';
import ChefTable from 'views/admin/dataTables/components/ChefTable';
import PackageTable from 'views/admin/dataTables/components/PackageTable';
import ReviewTable from 'views/admin/dataTables/components/ReviewTable';
import React from 'react';
import ReportTable from 'views/admin/dataTables/components/ReportTable';
import WalletRequest from './components/WalletRequest';
import ContentFilter from './components/ContentFilter';

export default function DataTables() {
  const location = useLocation();
  console.log('Current path in DataTables:', location.pathname);

  const tableNames = {
    '/admin/data-tables/users': 'Users Management',
    '/admin/data-tables/food-types': 'Food-type Management',
    '/admin/data-tables/chefs': 'Chefs Management',
    '/admin/data-tables/packages': 'Packages Management',
    '/admin/data-tables/reviews': 'Review Management',
    '/admin/data-tables/reports': 'Report Management',
    '/admin/data-tables/wallet-requests': 'Wallet Requests',
    '/admin/data-tables/content-filter': 'Content Filter',
  };

  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }} px="20px">
      <Text fontSize="2xl" fontWeight="bold" mb="20px">
        {tableNames[location.pathname] || 'Data Tables'}
      </Text>
      <Routes>
        <Route
          path="users"
          element={
            <UserTable />
          }
        />
        <Route
          path="food-types"
          element={
            <FoodTypeTable />
          }
        />
        <Route
          path="chefs"
          element={
            <ChefTable />
          }
        />
        <Route
          path="packages"
          element={
            <PackageTable />
          }
        />
        <Route
          path="reviews"
          element={
            <ReviewTable />
          }
        />
        <Route
          path="reports"
          element={
            <ReportTable />
          }
        />
        <Route
          path="wallet-requests"
          element={
            <WalletRequest />
          }
        />
        <Route 
          path='content-filter'
          element={
            <ContentFilter />
          }
        />
        <Route
          path="/"
          element={<Text>Select a table from the menu to view its content.</Text>}
        />
      </Routes>
    </Box>
  );
}