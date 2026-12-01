/* eslint-disable */
import React, { useEffect, useState } from 'react';
import {
  Flex,
  Box,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  Button,
  useToast,
  IconButton,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Input,
} from '@chakra-ui/react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import Card from 'components/card/Card'; // Giả sử bạn có component Card
import { DeleteIcon, ViewIcon } from '@chakra-ui/icons';
import useAxios from 'config/AXIOS_API'; // Giả sử bạn có custom hook useAxios

const columnHelper = createColumnHelper();

export default function ChefTable() {
  const [tableData, setTableData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const [selectedMenus, setSelectedMenus] = useState([]);
  const [selectedMenuItems, setSelectedMenuItems] = useState([]);
  const [selectedDishes, setSelectedDishes] = useState([]);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deletingIds, setDeletingIds] = useState([]);
  const [deletedMenuIds, setDeletedMenuIds] = useState([]);
  const [deletedDishIds, setDeletedDishIds] = useState([]);
  const [rejectChefId, setRejectChefId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const toast = useToast();
  const axiosInstances = useAxios();
  const {
    isOpen: isMenusOpen,
    onOpen: onMenusOpen,
    onClose: onMenusClose,
  } = useDisclosure();
  const {
    isOpen: isMenuItemsOpen,
    onOpen: onMenuItemsOpen,
    onClose: onMenuItemsClose,
  } = useDisclosure();
  const {
    isOpen: isDishesOpen,
    onOpen: onDishesOpen,
    onClose: onDishesClose,
  } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const {
    isOpen: isRejectOpen,
    onOpen: onRejectOpen,
    onClose: onRejectClose,
  } = useDisclosure();

  // Fetch chef data
  const fetchChefData = async () => {
    try {
      const { pageNo, pageSize } = pagination;
      const sortBy = sorting[0]?.id || 'id';
      const sortDir = sorting[0]?.desc ? 'desc' : 'asc';
      const endpoint = showPendingOnly ? '/chefs/pending' : '/admin/chefs';
      const response = await axiosInstances.get(endpoint, {
        params: { pageNo, pageSize, sortBy, sortDir },
      });
      if (response.status === 200) {
        if (showPendingOnly) {
          // Chuẩn hóa dữ liệu từ /chefs/pending
          const normalizedData = response.data.content.map((item) => ({
            id: item.user.id,
            fullName: item.user.fullName,
            email: item.user.email,
            phone: item.user.phone,
            chefId: item.id,
            status: item.status,
            bio: item.bio,
          }));
          setTableData(normalizedData);
        } else {
          // Dữ liệu từ /admin/chefs
          setTableData(response.data.content);
        }
        setPagination((prev) => ({
          ...prev,
          totalPages: response.data.totalPages || 1,
        }));
        console.log('Chef data:', response.data);
      }
    } catch (error) {
      console.error('Error fetching chef data:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch chef data.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    }
  };

  // Toggle pending filter
  const handleTogglePending = () => {
    setShowPendingOnly((prev) => !prev);
    setPagination((prev) => ({ ...prev, pageNo: 0 }));
  };

  // Fetch menus for a chef
  const fetchMenus = async (chefId) => {
    try {
      const response = await axiosInstances.get(`/menus?chefId=${chefId}`);
      const menus = response.data.content || [];
      setSelectedMenus(menus);
    } catch (error) {
      console.error('Error fetching menus:', error);
      setSelectedMenus([]);
      toast({
        title: 'Error',
        description: 'Failed to fetch menus.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    }
  };

  // Fetch dishes for a chef
  const fetchDishes = async (chefId) => {
    try {
      const response = await axiosInstances.get(`/dishes?chefId=${chefId}`);
      setSelectedDishes(response.data.content || []);
    } catch (error) {
      console.error('Error fetching dishes:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch dishes.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    }
  };

  useEffect(() => {
    fetchChefData();
  }, [pagination.pageNo, pagination.pageSize, sorting, showPendingOnly]);

  // Approve chef
  const approveChef = async (chefId) => {
    console.log("id", chefId);
    try {
      const response = await axiosInstances.put(`/chefs/approve/${chefId}`);
      toast({
        title: 'Chef Approved',
        description: `Chef with ID ${chefId} has been approved!`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      return response.data;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to approve chef.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      throw error;
    }
  };

  // Reject chef
  const rejectChef = async (chefId, reason) => {
    try {
      // const response = await axiosInstances.put(`/chefs/reject/${chefId}`, {
      //   reason,
      // });
      const response = await axiosInstances.put(`/chefs/reject/${chefId}?reason=${encodeURIComponent(reason)}`);
      toast({
        title: 'Chef Rejected',
        description: `Chef with ID ${chefId} has been rejected!`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      return response.data;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to reject chef.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      throw error;
    }
  };

  const handleApprove = async (chefId) => {
    await approveChef(chefId);
    setTableData((prevData) =>
      prevData.map((chef) =>
        chef.chefId === chefId ? { ...chef, status: 'ACTIVE' } : chef,
      ),
    );
  };

  const handleReject = async () => {
    if (!rejectChefId || !rejectReason.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide a reason for rejection.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    try {
      await rejectChef(rejectChefId, rejectReason);
      setTableData((prevData) =>
        prevData.map((chef) =>
          chef.chefId === rejectChefId ? { ...chef, status: 'REJECTED' } : chef,
        ),
      );
      setRejectReason('');
      setRejectChefId(null);
      onRejectClose();
    } catch (error) {
      console.error('Error rejecting chef:', error);
    }
  };

  const handleOpenRejectModal = (chefId) => {
    setRejectChefId(chefId);
    setRejectReason('');
    onRejectOpen();
  };

  // View menus
  const handleViewMenus = (chefId) => {
    fetchMenus(chefId);
    onMenusOpen();
  };

  // View dishes of chef
  const handleViewAllDishes = (chefId) => {
    fetchDishes(chefId);
    onDishesOpen();
  };

  // View menu items
  const handleViewMenuItems = (menu) => {
    setSelectedMenuItems(menu.menuItems || []);
    onMenuItemsOpen();
  };

  // Delete confirmation
  const confirmDelete = (menuId, menuName) => {
    setItemToDelete({ type: 'menu', id: menuId, name: menuName });
    onDeleteOpen();
  };

  const confirmDeleteDish = (dishId, dishName) => {
    setItemToDelete({ type: 'dish', id: dishId, name: dishName });
    onDeleteOpen();
  };

  const handleDeleteMenu = async () => {
    if (!itemToDelete || itemToDelete.type !== 'menu') return;
    const { id, name } = itemToDelete;
    setDeletingIds((prev) => [...prev, id]);
    setDeletedMenuIds((prev) => [...prev, id]);
    try {
      await axiosInstances.delete(`/menus/${id}`);
      setSelectedMenus((prev) => prev.filter((menu) => menu.id !== id));
      toast({
        title: 'Success',
        description: `Menu "${name}" deleted successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } catch (error) {
      setDeletedMenuIds((prev) => prev.filter((delId) => delId !== id));
      toast({
        title: 'Error',
        description: 'Failed to delete menu.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setDeletingIds((prev) => prev.filter((delId) => delId !== id));
      setItemToDelete(null);
      onDeleteClose();
    }
  };

  const handleDeleteDish = async () => {
    if (!itemToDelete || itemToDelete.type !== 'dish') return;
    const { id, name } = itemToDelete;
    setDeletingIds((prev) => [...prev, id]);
    setDeletedDishIds((prev) => [...prev, id]);
    try {
      await axiosInstances.delete(`/dishes/${id}`);
      setSelectedDishes((prev) => prev.filter((dish) => dish.id !== id));
      toast({
        title: 'Success',
        description: `Dish "${name}" deleted successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } catch (error) {
      setDeletedDishIds((prev) => prev.filter((delId) => delId !== id));
      toast({
        title: 'Error',
        description: 'Failed to delete dish.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setDeletingIds((prev) => prev.filter((delId) => delId !== id));
      setItemToDelete(null);
      onDeleteClose();
    }
  };

  // Columns for chef table
  const chefColumns = [
    columnHelper.accessor('fullName', {
      id: 'fullName',
      header: () => (
        <Text fontSize="12px" color="gray.400">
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
        <Text fontSize="12px" color="gray.400">
          EMAIL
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
        <Text fontSize="12px" color="gray.400">
          PHONE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    ...(showPendingOnly
      ? [
        columnHelper.accessor('status', {
          id: 'status',
          header: () => (
            <Text fontSize="12px" color="gray.400">
              STATUS
            </Text>
          ),
          cell: (info) => (
            <Text color={textColor} fontSize="sm" fontWeight="700">
              {info.getValue() || 'N/A'}
            </Text>
          ),
        }),
        columnHelper.accessor('bio', {
          id: 'bio',
          header: () => (
            <Text fontSize="12px" color="gray.400">
              BIO
            </Text>
          ),
          cell: (info) => (
            <Text color={textColor} fontSize="sm">
              {info.getValue() || '-'}
            </Text>
          ),
        }),
      ]
      : []),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          ACTIONS
        </Text>
      ),
      cell: (info) => (
        <Flex gap="2">
          {showPendingOnly && info.row.original.status === 'PENDING' && (
            <>
              <Button
                size="sm"
                colorScheme="green"
                onClick={() => handleApprove(info.row.original.chefId)}
              >
                Approve
              </Button>
              <Button
                size="sm"
                colorScheme="red"
                onClick={() => handleOpenRejectModal(info.row.original.chefId)}
              >
                Reject
              </Button>
            </>
          )}
          {/* <Button
            size="sm"
            colorScheme="teal"
            onClick={() => handleViewMenus(info.row.original.chefId)}
          >
            View Menus
          </Button>
          <Button
            size="sm"
            colorScheme="purple"
            onClick={() => handleViewAllDishes(info.row.original.chefId)}
          >
            View Dishes
          </Button> */}

          {!showPendingOnly && info.row.original.status !== 'PENDING' && (
            <>
              <Button
                size="sm"
                colorScheme="teal"
                onClick={() => handleViewMenus(info.row.original.chefId)}
              >
                View Menus
              </Button>
              <Button
                size="sm"
                colorScheme="purple"
                onClick={() => handleViewAllDishes(info.row.original.chefId)}
              >
                View Dishes
              </Button>
            </>
          )}
        </Flex>
      ),
    }),
  ];

  // Columns for menus modal
  const menuColumns = [
    columnHelper.accessor('name', {
      id: 'name',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          NAME
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue() || 'N/A'}
        </Text>
      ),
      minWidth: 120,
    }),
    columnHelper.accessor('description', {
      id: 'description',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          DESCRIPTION
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue() || '-'}
        </Text>
      ),
      minWidth: 150,
    }),
    columnHelper.accessor('beforePrice', {
      id: 'beforePrice',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          BEFORE PRICE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue() != null ? `$${info.getValue().toFixed(2)}` : '-'}
        </Text>
      ),
      minWidth: 100,
    }),
    columnHelper.accessor('afterPrice', {
      id: 'afterPrice',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          AFTER PRICE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue() != null ? `$${info.getValue().toFixed(2)}` : '-'}
        </Text>
      ),
      minWidth: 100,
    }),
    columnHelper.accessor('discountPercentage', {
      id: 'discountPercentage',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          DISCOUNT (%)
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue() != null ? `${info.getValue()}%` : '-'}
        </Text>
      ),
      minWidth: 80,
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          ACTIONS
        </Text>
      ),
      cell: ({ row }) => (
        <Flex gap="2">
          {!deletedMenuIds.includes(row.original.id) && (
            <IconButton
              aria-label="Delete menu"
              icon={<DeleteIcon />}
              size="sm"
              colorScheme="red"
              isDisabled={deletingIds.includes(row.original.id)}
              onClick={() => confirmDelete(row.original.id, row.original.name)}
            />
          )}
          <IconButton
            aria-label="View menu items"
            icon={<ViewIcon />}
            size="sm"
            colorScheme="green"
            onClick={() => handleViewMenuItems(row.original)}
          />
        </Flex>
      ),
      minWidth: 80,
    }),
  ];

  // Columns for dishes modal
  const dishColumns = [
    columnHelper.accessor('name', {
      id: 'name',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          NAME
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
      minWidth: 120,
    }),
    columnHelper.accessor('description', {
      id: 'description',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          DESCRIPTION
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue() || '-'}
        </Text>
      ),
      minWidth: 150,
    }),
    columnHelper.accessor('basePrice', {
      id: 'basePrice',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          PRICE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          ${info.getValue().toFixed(2)}
        </Text>
      ),
      minWidth: 80,
    }),
    columnHelper.accessor('cookTime', {
      id: 'cookTime',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          COOK TIME
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue()} min
        </Text>
      ),
      minWidth: 80,
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          ACTIONS
        </Text>
      ),
      cell: ({ row }) => (
        <Flex gap="2">
          {!deletedDishIds.includes(row.original.id) && (
            <IconButton
              aria-label="Delete dish"
              icon={<DeleteIcon />}
              size="sm"
              colorScheme="red"
              isDisabled={deletingIds.includes(row.original.id)}
              onClick={() =>
                confirmDeleteDish(row.original.id, row.original.name)
              }
            />
          )}
        </Flex>
      ),
      minWidth: 60,
    }),
  ];

  const chefTable = useReactTable({
    data: tableData,
    columns: chefColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
  });

  const menuTable = useReactTable({
    data: selectedMenus,
    columns: menuColumns,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
  });

  const dishTable = useReactTable({
    data: selectedDishes,
    columns: dishColumns,
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
  });

  const handlePreviousPage = () => {
    setPagination((prev) => ({
      ...prev,
      pageNo: Math.max(prev.pageNo - 1, 0),
    }));
  };

  const handleNextPage = () => {
    setPagination((prev) => ({
      ...prev,
      pageNo: Math.min(prev.pageNo + 1, prev.totalPages - 1),
    }));
  };

  const handlePageSizeChange = (size) => {
    setPagination((prev) => ({
      ...prev,
      pageNo: 0,
      pageSize: size,
    }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({
      ...prev,
      pageNo: page,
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

  return (
    <>
      <Card
        flexDirection="column"
        w="100%"
        px="0px"
        overflowX={{ sm: 'scroll', lg: 'hidden' }}
      >
        <Flex justifyContent="flex-end" px="25px" mb="20px">
          <Button
            colorScheme={showPendingOnly ? 'blue' : 'gray'}
            size="sm"
            onClick={handleTogglePending}
          >
            {showPendingOnly ? 'Show All Chefs' : 'Show Pending Chefs'}
          </Button>
        </Flex>
        <Box>
          <Table variant="simple" color="gray.500" mb="24px" mt="12px">
            <Thead>
              {chefTable.getHeaderGroups().map((headerGroup) => (
                <Tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <Th
                      key={header.id}
                      colSpan={header.colSpan}
                      pe="10px"
                      borderColor={borderColor}
                      cursor="pointer"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <Flex
                        justifyContent="space-between"
                        align="center"
                        fontSize="12px"
                        color="gray.400"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {{ asc: ' ↑', desc: ' ↓' }[
                          header.column.getIsSorted()
                        ] ?? null}
                      </Flex>
                    </Th>
                  ))}
                </Tr>
              ))}
            </Thead>
            <Tbody>
              {chefTable.getRowModel().rows.map((row) => (
                <Tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <Td
                      key={cell.id}
                      fontSize={{ sm: '14px' }}
                      minW={{ sm: '150px', md: '200px', lg: 'auto' }}
                      borderColor="transparent"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </Td>
                  ))}
                </Tr>
              ))}
            </Tbody>
          </Table>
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

      {/* Modal for Menus */}
      <Modal
        isOpen={isMenusOpen}
        onClose={onMenusClose}
        size={{ base: 'full', md: '5xl' }}
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent
          maxW={{ base: '100%', md: '90%' }}
          mx={{ base: 0, md: 'auto' }}
        >
          <ModalHeader>Menu List</ModalHeader>
          <ModalCloseButton />
          <ModalBody overflowY="auto" p={{ base: 2, md: 4 }}>
            {selectedMenus.length > 0 ? (
              <Box overflowX="auto">
                <Table variant="simple" color="gray.500">
                  <Thead>
                    {menuTable.getHeaderGroups().map((headerGroup) => (
                      <Tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <Th
                            key={header.id}
                            borderColor={borderColor}
                            minW={header.column.columnDef.minWidth}
                            fontSize={{ base: '10px', md: '12px' }}
                            p={{ base: 2, md: 3 }}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                          </Th>
                        ))}
                      </Tr>
                    ))}
                  </Thead>
                  <Tbody>
                    {menuTable.getRowModel().rows.map((row) => (
                      <Tr key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <Td
                            key={cell.id}
                            fontSize={{ base: 'xs', md: 'sm' }}
                            p={{ base: 2, md: 3 }}
                            minW={cell.column.columnDef.minWidth}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </Td>
                        ))}
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
            ) : (
              <Text textAlign="center" fontSize="lg" color="gray.500" py={4}>
                Chef này chưa có menu
              </Text>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Modal for Menu Items */}
      <Modal
        isOpen={isMenuItemsOpen}
        onClose={onMenuItemsClose}
        size={{ base: 'full', md: 'md' }}
      >
        <ModalOverlay />
        <ModalContent
          maxW={{ base: '100%', md: '90%' }}
          mx={{ base: 0, md: 'auto' }}
        >
          <ModalHeader>Menu Items</ModalHeader>
          <ModalCloseButton />
          <ModalBody overflowY="auto" p={{ base: 2, md: 4 }}>
            {selectedMenuItems.length > 0 ? (
              <Box>
                {selectedMenuItems.map((item) => (
                  <Text
                    key={item.dishId}
                    fontSize={{ base: 'xs', md: 'sm' }}
                    py={1}
                  >
                    - {item.dishName}
                  </Text>
                ))}
              </Box>
            ) : (
              <Text fontSize={{ base: 'sm', md: 'md' }}>
                No items available.
              </Text>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Modal for All Dishes */}
      <Modal
        isOpen={isDishesOpen}
        onClose={onDishesClose}
        size={{ base: 'full', md: '5xl' }}
        scrollBehavior="inside"
      >
        <ModalOverlay />
        <ModalContent
          maxW={{ base: '100%', md: '90%' }}
          mx={{ base: 0, md: 'auto' }}
        >
          <ModalHeader>All Dishes</ModalHeader>
          <ModalCloseButton />
          <ModalBody overflowY="auto" p={{ base: 2, md: 4 }}>
            {selectedDishes.length > 0 ? (
              <Box overflowX="auto">
                <Table variant="simple" color="gray.500">
                  <Thead>
                    {dishTable.getHeaderGroups().map((headerGroup) => (
                      <Tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <Th
                            key={header.id}
                            borderColor={borderColor}
                            minW={header.column.columnDef.minWidth}
                            fontSize={{ base: '10px', md: '12px' }}
                            p={{ base: 2, md: 3 }}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                          </Th>
                        ))}
                      </Tr>
                    ))}
                  </Thead>
                  <Tbody>
                    {dishTable.getRowModel().rows.map((row) => (
                      <Tr key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <Td
                            key={cell.id}
                            fontSize={{ base: 'xs', md: 'sm' }}
                            p={{ base: 2, md: 3 }}
                            minW={cell.column.columnDef.minWidth}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </Td>
                        ))}
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
            ) : (
              <Text textAlign="center" fontSize="lg" color="gray.500" py={4}>
                Chef này chưa có món ăn
              </Text>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Modal for Delete Confirmation */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setItemToDelete(null);
          onDeleteClose();
        }}
        size={{ base: 'full', md: 'md' }}
      >
        <ModalOverlay />
        <ModalContent
          maxW={{ base: '100%', md: '90%' }}
          mx={{ base: 0, md: 'auto' }}
        >
          <ModalHeader>Xác nhận xóa</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text fontSize={{ base: 'sm', md: 'md' }}>
              {itemToDelete
                ? `Bạn có chắc muốn xóa ${itemToDelete.type === 'menu' ? 'menu' : 'món'
                } "${itemToDelete.name}" không?`
                : 'Bạn có chắc muốn xóa mục này không?'}
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setItemToDelete(null);
                onDeleteClose();
              }}
              size={{ base: 'sm', md: 'md' }}
            >
              Hủy
            </Button>
            <Button
              colorScheme="red"
              onClick={
                itemToDelete?.type === 'menu'
                  ? handleDeleteMenu
                  : handleDeleteDish
              }
              isDisabled={!itemToDelete}
              size={{ base: 'sm', md: 'md' }}
            >
              Xóa
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal for Reject Chef */}
      <Modal
        isOpen={isRejectOpen}
        onClose={() => {
          setRejectReason('');
          setRejectChefId(null);
          onRejectClose();
        }}
        size={{ base: 'full', md: 'md' }}
      >
        <ModalOverlay />
        <ModalContent
          maxW={{ base: '100%', md: '90%' }}
          mx={{ base: 0, md: 'auto' }}
        >
          <ModalHeader>Từ chối Chef</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb="4" fontSize={{ base: 'sm', md: 'md' }}>
              Vui lòng nhập lý do từ chối:
            </Text>
            <Input
              placeholder="Nhập lý do từ chối..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              size={{ base: 'sm', md: 'md' }}
              fontSize={{ base: 'sm', md: 'md' }}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setRejectReason('');
                setRejectChefId(null);
                onRejectClose();
              }}
              size={{ base: 'sm', md: 'md' }}
            >
              Hủy
            </Button>
            <Button
              colorScheme="red"
              onClick={handleReject}
              size={{ base: 'sm', md: 'md' }}
            >
              Từ chối
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}