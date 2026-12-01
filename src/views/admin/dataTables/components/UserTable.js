/* eslint-disable */
import { DeleteIcon } from '@chakra-ui/icons';
import {
  Box,
  Flex,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  Button,
} from '@chakra-ui/react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import Card from 'components/card/Card';
import Menu from 'components/menu/MainMenu';
import useAxios from 'config/AXIOS_API';
import { useAuth } from 'contexts/AuthContext';
import { AuthContext } from 'contexts/AuthContext';
import * as React from 'react';

const columnHelper = createColumnHelper();

export default function UserTable() {
  const { isAuthenticated, loading, logout } = useAuth();
  const [tableData, setTableData] = React.useState([]);
  const [sorting, setSorting] = React.useState([]);
  const [pagination, setPagination] = React.useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const axiosInstances = useAxios();
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchUserData = async () => {
    if (!isAuthenticated || loading) return;
    try {
      setIsLoading(true);
      const { pageNo, pageSize } = pagination;
      const sortBy = sorting[0]?.id || 'id';
      const sortDir = sorting[0]?.desc ? 'desc' : 'asc';

      const response = await axiosInstances.get('/admin/users', {
        params: {
          pageNo,
          pageSize,
          sortBy,
          sortDir,
        },
      });

      if (response.status === 200) {
        setTableData(response.data.content);
        setPagination((prev) => ({
          ...prev,
          totalPages: response.data.totalPages || 1,
        }));
        console.log('User data:', response.data);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchUserData();
  }, [pagination.pageNo, pagination.pageSize, sorting]);

  const handleDelete = async (userId) => {
    try {
      const response = await axiosInstances.delete(`/admin/users/${userId}`);
      if (response.status === 200 || response.status === 204) {
        setTableData((prevData) =>
          prevData.filter((user) => user.id !== userId),
        );
        console.log(`User with ID ${userId} deleted successfully`);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleBan = async (userId, currentBanStatus) => {
    try {
      const response = await axiosInstances.put(
        `/admin/users/${userId}/ban`,
        null,
        {
          params: {
            banned: !currentBanStatus, // Toggle ban status
          },
        },
      );
      if (response.status === 200) {
        setTableData((prevData) =>
          prevData.map((user) =>
            user.id === userId ? { ...user, banned: !currentBanStatus } : user,
          ),
        );
        console.log(
          `User with ID ${userId} ${
            !currentBanStatus ? 'banned' : 'unbanned'
          } successfully`,
        );
      }
    } catch (error) {
      console.error('Error updating ban status:', error);
    }
  };

  const columns = [
    columnHelper.accessor('fullName', {
      id: 'fullName',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          FULL NAME
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('email', {
      id: 'email',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          EMAIL
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('dob', {
      id: 'dob',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          DATE OF BIRTH
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('gender', {
      id: 'gender',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          GENDER
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('phone', {
      id: 'phone',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          PHONE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('username', {
      id: 'username',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          USERNAME
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('roleId', {
      id: 'roleId',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          ROLE
        </Text>
      ),
      cell: (info) => {
        const roleMap = {
          1: 'ADMIN',
          2: 'CUSTOMER',
          3: 'CHEF',
        };
        const roleName = roleMap[info.getValue()];
        return roleName ? (
          <Text color={textColor} fontSize="sm" fontWeight="700">
            {roleName}
          </Text>
        ) : null;
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          ACTIONS
        </Text>
      ),
      cell: (info) => (
        <Flex gap="2">
          <Button
            colorScheme="red"
            size="sm"
            onClick={() => handleDelete(info.row.original.id)}
          >
            <DeleteIcon />
          </Button>
          <Button
            colorScheme={info.row.original.banned ? 'green' : 'yellow'}
            size="sm"
            onClick={() =>
              handleBan(info.row.original.id, info.row.original.banned)
            }
          >
            {info.row.original.banned ? 'Unban' : 'Ban'}
          </Button>
        </Flex>
      ),
    }),
  ];

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
  });

  const handlePreviousPage = () => {
    setPagination((prev) => ({
      ...prev,
      pageNo: Math.max(0, prev.pageNo - 1),
    }));
  };

  const handleNextPage = () => {
    setPagination((prev) => ({
      ...prev,
      pageNo: Math.min(prev.totalPages - 1, prev.pageNo + 1),
    }));
  };
  const handlePageSizeChange = (size) => {
    setPagination((prev) => ({
      ...prev,
      pageNo: 0,
      pageSize: size,
    }));
  };

  const getPaginationRange = () => {
    const { pageNo, totalPages } = pagination;
    const maxPagesToShow = 5;
    const pages = [];

    if (totalPages <= maxPagesToShow) {
      for (let i = 0; i < totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(0);

      let startPage = Math.max(1, pageNo - 2);
      let endPage = Math.min(totalPages - 2, pageNo + 2);

      if (pageNo < 3) {
        endPage = maxPagesToShow - 2;
      }
      if (pageNo > totalPages - 4) {
        startPage = totalPages - maxPagesToShow + 1;
      }

      if (startPage > 1) {
        pages.push('...');
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < totalPages - 1) {
        pages.push('...');
      }

      pages.push(totalPages - 1);
    }

    return pages;
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({
      ...prev,
      pageNo: page,
    }));
  };

  return (
    <Card
      flexDirection="column"
      w="100%"
      px="0px"
      overflowX={{ sm: 'scroll', lg: 'hidden' }}
    >
      <Flex px="25px" mb="8px" justifyContent="space-between" align="center">
        {/* <Text color={textColor} fontSize="22px" fontWeight="700" lineHeight="100%">
          User Management
        </Text>
        <Menu /> */}
      </Flex>
      <Box>
        <Table variant="simple" color="gray.500" mb="24px" mt="12px">
          <Thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <Tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <Th
                    key={header.id}
                    borderColor={borderColor}
                    cursor="pointer"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <Flex
                      justifyContent="space-between"
                      align="center"
                      fontSize={{ sm: '10px', lg: '12px' }}
                      color="gray.400"
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {{ asc: ' ↑', desc: ' ↓' }[header.column.getIsSorted()] ??
                        null}
                    </Flex>
                  </Th>
                ))}
              </Tr>
            ))}
          </Thead>
          <Tbody>
            {table.getRowModel().rows.map((row) => (
              <Tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <Td
                    key={cell.id}
                    fontSize={{ sm: '14px' }}
                    borderColor="transparent"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Td>
                ))}
              </Tr>
            ))}
          </Tbody>
        </Table>
        {/* Pagination */}
        <Flex
          justifyContent="space-between"
          alignItems="center"
          px="25px"
          mb="20px"
        >
          <Flex alignItems="center" gap="2">
            <Text>Show</Text>
            <select
              value={pagination.pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <Text>entries</Text>
          </Flex>
          <Flex alignItems="center" gap="2">
            <Button
              onClick={handlePreviousPage}
              isDisabled={pagination.pageNo === 0}
              colorScheme="blue"
              size="sm"
            >
              Previous
            </Button>
            {getPaginationRange().map((page, index) => (
              <React.Fragment key={index}>
                {page === '...' ? (
                  <Text mx="2" color={textColor}>
                    ...
                  </Text>
                ) : (
                  <Button
                    onClick={() => handlePageChange(page)}
                    colorScheme={pagination.pageNo === page ? 'blue' : 'gray'}
                    size="sm"
                  >
                    {page + 1}
                  </Button>
                )}
              </React.Fragment>
            ))}
            <Button
              onClick={handleNextPage}
              isDisabled={pagination.pageNo >= pagination.totalPages - 1}
              colorScheme="blue"
              size="sm"
            >
              Next
            </Button>
          </Flex>
        </Flex>
      </Box>
    </Card>
  );
}
