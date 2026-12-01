import React from 'react';
import { Icon, layout } from '@chakra-ui/react';
import { MdBarChart, MdPerson, MdHome, MdLock, MdChat, MdNotifications } from 'react-icons/md';

// Admin Imports
import MainDashboard from 'views/admin/default';
import Profile from 'views/admin/profile';
import DataTables from 'views/admin/dataTables';

// Auth Imports
import SignInCentered from 'views/auth/signIn';
import ForgotPassword from 'views/auth/forgot-password';
import ResetPassword from 'views/auth/reset-password';
// Components cho các bảng con
import UserTable from 'views/admin/dataTables/components/UserTable';
import FoodTypeTable from 'views/admin/dataTables/components/FoodTypeTable';
import ChefTable from 'views/admin/dataTables/components/ChefTable';
import PackageTable from 'views/admin/dataTables/components/PackageTable';
import ReviewTable from 'views/admin/dataTables/components/ReviewTable';
import ReportTable from 'views/admin/dataTables/components/ReportTable';
import LandingPage from 'views/landingPage/landing-page';
import WalletRequest from 'views/admin/dataTables/components/WalletRequest';
import ContentFilter from 'views/admin/dataTables/components/ContentFilter';
import Chat from 'views/admin/chat';
import BroadcastNotifications from 'views/admin/notifications';

const routes = [
  {
    name: 'Main Dashboard',
    layout: '/admin',
    path: '/default',
    icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
    component: <MainDashboard />,
  },
  {
    name: 'Manages',
    layout: '/admin',
    icon: <Icon as={MdBarChart} width="20px" height="20px" color="inherit" />,
    path: '/data-tables',
    component: <DataTables />,
    children: [
      {
        name: 'Users Management',
        layout: '/admin',
        path: '/data-tables/users',
        component: <UserTable />,
      },
      {
        name: 'Food-type Management',
        layout: '/admin',
        path: '/data-tables/food-types',
        component: <FoodTypeTable />,
      },
      {
        name: 'Chefs Management',
        layout: '/admin',
        path: '/data-tables/chefs',
        component: <ChefTable />,
      },
      {
        name: 'Packages Management',
        layout: '/admin',
        path: '/data-tables/packages',
        component: <PackageTable />,
      },
      {
        name: 'Reviews Management',
        layout: '/admin',
        path: '/data-tables/reviews',
        component: <ReviewTable />,
      },
      {
        name: 'Reports Management',
        layout: '/admin',
        path: '/data-tables/reports',
        component: <ReportTable />,
      },
      {
        name: 'Wallet Requests',
        layout: '/admin',
        path: '/data-tables/wallet-requests',
        component: <WalletRequest />,
      },
      {
        name: 'Content Filter',
        layout: '/admin',
        path: '/data-tables/content-filter',
        component: <ContentFilter />
      }
    ],
  },
  {
    name: 'Profile',
    layout: '/admin',
    path: '/profile',
    icon: <Icon as={MdPerson} width="20px" height="20px" color="inherit" />,
    component: <Profile />,
  },
  {
    name: 'Sign In',
    layout: '/auth',
    path: '/sign-in',
    icon: <Icon as={MdLock} width="20px" height="20px" color="inherit" />,
    component: <SignInCentered />,
  },
  {
    name: 'Forgot Password',
    layout: '/auth',
    path: '/forgot-password',
    icon: <Icon as={MdLock} width="20px" height="20px" color="inherit" />,
    component: <ForgotPassword />,
  },
  {
    name: 'Reset Password',
    layout: '/auth',
    path: '/reset-password',
    icon: <Icon as={MdLock} width="20px" height="20px" color="inherit" />,
    component: <ResetPassword />,
  },
  {
    name: 'Landing Page',
    layout: '/landingPage',
    path: '/landing-page',
    component: <LandingPage />,
  },
  {
    name: 'Chat',
    layout: '/admin',
    path: '/chat',
    icon: <Icon as={MdChat} width="20px" height="20px" color="inherit"/>,
    component: <Chat />
  },
  {
    name: 'Thông báo',
    layout: '/admin',
    path: '/notifications',
    icon: <Icon as={MdNotifications} width="20px" height="20px" color="inherit" />,
    component: <BroadcastNotifications />,
  }
];

export default routes;
