/* eslint-disable */
import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Icon,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  NumberDecrementStepper,
  NumberIncrementStepper,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  Select,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import Card from 'components/card/Card';
import { MdDelete, MdEdit } from 'react-icons/md';
import useAxios from 'config/AXIOS_API';

const columnHelper = createColumnHelper();

export default function PackageTable() {
  const [allData, setAllData] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const [newPackage, setNewPackage] = useState({
    name: '',
    durationDays: 1,
    discount: 0,
    maxDishesPerMeal: 1,
    maxGuestCountPerMeal: 1,
  });
  const [editPackage, setEditPackage] = useState(null);
  const [deletePackageId, setDeletePackageId] = useState(null);
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const toast = useToast();
  const axiosInstances = useAxios();
  const {
    isOpen: isCreateOpen,
    onOpen: onCreateOpen,
    onClose: onCreateClose,
  } = useDisclosure();
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  // Fetch all packages
  const fetchPackages = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstances.get('/packages');
      const data = response.data || [];
      setAllData(data);
      setPagination((prev) => ({
        ...prev,
        totalPages: Math.ceil(data.length / prev.pageSize) || 1,
      }));
      const start = pagination.pageNo * pagination.pageSize;
      const end = start + pagination.pageSize;
      setTableData(data.slice(start, end));
    } catch (error) {
      console.error('Error fetching packages:', error.response?.data);
      toast({
        title: 'Error',
        description: 'Failed to fetch packages.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const newTotalPages = Math.ceil(allData.length / pagination.pageSize) || 1;
    const newPageNo = Math.min(pagination.pageNo, newTotalPages - 1);
    setPagination((prev) => ({
      ...prev,
      totalPages: newTotalPages,
      pageNo: newPageNo,
    }));
    const start = newPageNo * pagination.pageSize;
    const end = start + pagination.pageSize;
    setTableData(allData.slice(start, end));
  }, [allData, pagination.pageSize, pagination.pageNo]);

  useEffect(() => {
    fetchPackages();
  }, []);

  // Create package
  const handleCreatePackage = async () => {
    if (!newPackage.name.trim()) {
      toast({
        title: 'Error',
        description: 'Package name is required.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await axiosInstances.post('/packages', newPackage);
      setAllData((prev) => [...prev, response.data]);
      toast({
        title: 'Success',
        description: `Package "${newPackage.name}" created successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setNewPackage({
        name: '',
        durationDays: 1,
        discount: 0,
        maxDishesPerMeal: 1,
        maxGuestCountPerMeal: 1,
      });
      onCreateClose();
    } catch (error) {
      console.error('Error creating package:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to create package.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Update package
  const handleUpdatePackage = async () => {
    if (!editPackage || !editPackage.name.trim()) {
      toast({
        title: 'Error',
        description: 'Package name is required.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await axiosInstances.put(
        `/packages/${editPackage.id}`,
        editPackage,
      );
      setAllData((prev) =>
        prev.map((pkg) => (pkg.id === editPackage.id ? response.data : pkg)),
      );
      toast({
        title: 'Success',
        description: `Package "${editPackage.name}" updated successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setEditPackage(null);
      onEditClose();
    } catch (error) {
      console.error('Error updating package:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to update package.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Delete package
  const handleDeletePackage = async () => {
    if (!deletePackageId) return;
    setIsLoading(true);
    try {
      await axiosInstances.delete(`/packages/${deletePackageId.id}`);
      setAllData((prev) => prev.filter((pkg) => pkg.id !== deletePackageId.id));
      toast({
        title: 'Success',
        description: `Package "${deletePackageId.name}" deleted successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setDeletePackageId(null);
      onDeleteClose();
    } catch (error) {
      console.error('Error deleting package:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to delete package.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    columnHelper.accessor('name', {
      id: 'name',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          NAME
        </Text>
      ),
      cell: (info) => (
        <Flex align="center">
          <Text color={textColor} fontSize="sm" fontWeight="700">
            {info.getValue()}
          </Text>
        </Flex>
      ),
    }),
    columnHelper.accessor('durationDays', {
      id: 'durationDays',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          DURATION (DAYS)
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('discount', {
      id: 'discount',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          DISCOUNT
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {(info.getValue() * 100).toFixed(0)}%
        </Text>
      ),
    }),
    columnHelper.accessor('maxDishesPerMeal', {
      id: 'maxDishesPerMeal',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          MAX DISHES
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('maxGuestCountPerMeal', {
      id: 'maxGuestCountPerMeal',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          MAX GUESTS
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          ACTIONS
        </Text>
      ),
      cell: ({ row }) => (
        <Flex gap="2">
          <IconButton
            aria-label="Edit package"
            icon={<MdEdit />}
            size="sm"
            colorScheme="blue"
            isDisabled={isLoading}
            onClick={() => {
              setEditPackage(row.original);
              onEditOpen();
            }}
          />
          <IconButton
            aria-label="Delete package"
            icon={<MdDelete />}
            size="sm"
            colorScheme="red"
            isDisabled={isLoading}
            onClick={() => {
              setDeletePackageId({
                id: row.original.id,
                name: row.original.name,
              });
              onDeleteOpen();
            }}
          />
        </Flex>
      ),
    }),
  ];

  const table = useReactTable({
    data: tableData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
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

  const handlePageChange = (pageIndex) => {
    setPagination((prev) => ({
      ...prev,
      pageNo: pageIndex,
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

  return (
    <Card
      flexDirection="column"
      w="100%"
      px="0px"
      overflowX={{ sm: 'scroll', lg: 'hidden' }}
    >
      <Flex px="25px" mb="8px" justifyContent="flex-end" align="center">
        <Button
          colorScheme="green"
          onClick={onCreateOpen}
          isDisabled={isLoading}
        >
          Add Package
        </Button>
      </Flex>
      <Box>
        <Table variant="simple" color="gray.500" mb="24px" mt="12px">
          <Thead>
            {table.getHeaderGroups().map((headerGroup) => (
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
                      fontSize={{ sm: '10px', lg: '12px' }}
                      color="gray.400"
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {{
                        asc: ' ↑',
                        desc: ' ↓',
                      }[header.column.getIsSorted()] ?? null}
                    </Flex>
                  </Th>
                ))}
              </Tr>
            ))}
          </Thead>
          <Tbody>
            {isLoading ? (
              <Tr>
                <Td colSpan={columns.length} textAlign="center">
                  <Text>Loading...</Text>
                </Td>
              </Tr>
            ) : tableData.length === 0 ? (
              <Tr>
                <Td colSpan={columns.length} textAlign="center">
                  <Text>No data available</Text>
                </Td>
              </Tr>
            ) : (
              table.getRowModel().rows.map((row) => (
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
              ))
            )}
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
            <Select
              value={pagination.pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              width="100px"
              isDisabled={isLoading}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </Select>
            <Text>entries</Text>
          </Flex>
          <Flex alignItems="center" gap="2">
            <Button
              onClick={handlePreviousPage}
              isDisabled={pagination.pageNo === 0 || isLoading}
              colorScheme="blue"
              size="sm"
              aria-label="Go to previous page"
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
              isDisabled={
                pagination.pageNo >= pagination.totalPages - 1 || isLoading
              }
              colorScheme="blue"
              size="sm"
              aria-label="Go to next page"
            >
              Next
            </Button>
          </Flex>
        </Flex>
      </Box>

      {/* Create Package Modal */}
      <Modal isOpen={isCreateOpen} onClose={onCreateClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Package</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb="4">
              <FormLabel>Name</FormLabel>
              <Input
                value={newPackage.name}
                onChange={(e) =>
                  setNewPackage({ ...newPackage, name: e.target.value })
                }
                placeholder="Enter package name"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Duration (Days)</FormLabel>
              <NumberInput
                min={1}
                value={newPackage.durationDays}
                onChange={(value) =>
                  setNewPackage({
                    ...newPackage,
                    durationDays: parseInt(value) || 1,
                  })
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Discount (%)</FormLabel>
              <NumberInput
                min={0}
                max={100}
                value={newPackage.discount * 100}
                onChange={(value) =>
                  setNewPackage({
                    ...newPackage,
                    discount: (parseFloat(value) || 0) / 100,
                  })
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Max Dishes Per Meal</FormLabel>
              <NumberInput
                min={1}
                value={newPackage.maxDishesPerMeal}
                onChange={(value) =>
                  setNewPackage({
                    ...newPackage,
                    maxDishesPerMeal: parseInt(value) || 1,
                  })
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Max Guests Per Meal</FormLabel>
              <NumberInput
                min={1}
                value={newPackage.maxGuestCountPerMeal}
                onChange={(value) =>
                  setNewPackage({
                    ...newPackage,
                    maxGuestCountPerMeal: parseInt(value) || 1,
                  })
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={onCreateClose}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="green"
              onClick={handleCreatePackage}
              isDisabled={!newPackage.name.trim() || isLoading}
              isLoading={isLoading}
            >
              Create
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit Package Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setEditPackage(null);
          onEditClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Package</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {editPackage && (
              <>
                <FormControl mb="4">
                  <FormLabel>Name</FormLabel>
                  <Input
                    value={editPackage.name}
                    onChange={(e) =>
                      setEditPackage({ ...editPackage, name: e.target.value })
                    }
                    placeholder="Enter package name"
                    isDisabled={isLoading}
                  />
                </FormControl>
                <FormControl mb="4">
                  <FormLabel>Duration (Days)</FormLabel>
                  <NumberInput
                    min={1}
                    value={editPackage.durationDays}
                    onChange={(value) =>
                      setEditPackage({
                        ...editPackage,
                        durationDays: parseInt(value) || 1,
                      })
                    }
                    isDisabled={isLoading}
                  >
                    <NumberInputField />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>
                <FormControl mb="4">
                  <FormLabel>Discount (%)</FormLabel>
                  <NumberInput
                    min={0}
                    max={100}
                    value={editPackage.discount * 100}
                    onChange={(value) =>
                      setEditPackage({
                        ...editPackage,
                        discount: (parseFloat(value) || 0) / 100,
                      })
                    }
                    isDisabled={isLoading}
                  >
                    <NumberInputField />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>
                <FormControl mb="4">
                  <FormLabel>Max Dishes Per Meal</FormLabel>
                  <NumberInput
                    min={1}
                    value={editPackage.maxDishesPerMeal}
                    onChange={(value) =>
                      setEditPackage({
                        ...editPackage,
                        maxDishesPerMeal: parseInt(value) || 1,
                      })
                    }
                    isDisabled={isLoading}
                  >
                    <NumberInputField />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>
                <FormControl mb="4">
                  <FormLabel>Max Guests Per Meal</FormLabel>
                  <NumberInput
                    min={1}
                    value={editPackage.maxGuestCountPerMeal}
                    onChange={(value) =>
                      setEditPackage({
                        ...editPackage,
                        maxGuestCountPerMeal: parseInt(value) || 1,
                      })
                    }
                    isDisabled={isLoading}
                  >
                    <NumberInputField />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setEditPackage(null);
                onEditClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleUpdatePackage}
              isDisabled={!editPackage?.name.trim() || isLoading}
              isLoading={isLoading}
            >
              Update
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Package Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setDeletePackageId(null);
          onDeleteClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirm Delete</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              {deletePackageId
                ? `Are you sure you want to delete package "${deletePackageId.name}"?`
                : 'Are you sure you want to delete this package?'}
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setDeletePackageId(null);
                onDeleteClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="red"
              onClick={handleDeletePackage}
              isDisabled={!deletePackageId || isLoading}
              isLoading={isLoading}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Card>
  );
}
