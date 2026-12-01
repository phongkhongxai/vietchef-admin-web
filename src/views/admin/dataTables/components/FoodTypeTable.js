/* eslint-disable */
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
  IconButton,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  useDisclosure,
  useToast,
  Input,
  FormControl,
  FormLabel,
  Select,
} from '@chakra-ui/react';
import * as React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { DeleteIcon, EditIcon } from '@chakra-ui/icons';
import Card from 'components/card/Card';
import useAxios from 'config/AXIOS_API';

const columnHelper = createColumnHelper();

export default function FoodTypeTable() {
  const [sorting, setSorting] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const axiosInstances = useAxios();
  const [allData, setAllData] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);
  const [deletingIds, setDeletingIds] = React.useState([]);
  const [foodTypeToDelete, setFoodTypeToDelete] = React.useState(null);
  const [foodTypeToEdit, setFoodTypeToEdit] = React.useState(null);
  const [newFoodTypeName, setNewFoodTypeName] = React.useState('');
  const toast = useToast();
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
  const [pagination, setPagination] = React.useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });

  // Fetch food types
  React.useEffect(() => {
    const fetchFoodType = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstances.get('/food-types');
        const data = response.data;
        setAllData(data);
        setPagination((prev) => ({
          ...prev,
          totalPages: Math.ceil(data.length / prev.pageSize) || 1,
        }));
        const start = pagination.pageNo * pagination.pageSize;
        const end = start + pagination.pageSize;
        setTableData(data.slice(start, end));
      } catch (error) {
        console.error('Error fetching food types:', error.response?.data);
        toast({
          title: 'Error',
          description: 'Failed to fetch food types.',
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchFoodType();
  }, []);

  // Update tableData and totalPages when allData or pagination changes
  React.useEffect(() => {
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

  // Create food type
  const handleCreateFoodType = async () => {
    if (!newFoodTypeName.trim()) {
      toast({
        title: 'Error',
        description: 'Food type name is required.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await axiosInstances.post('/food-types', {
        name: newFoodTypeName,
      });
      setAllData((prev) => [...prev, response.data]);
      toast({
        title: 'Success',
        description: `Food type "${newFoodTypeName}" created successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setNewFoodTypeName('');
      onCreateClose();
    } catch (error) {
      console.error('Error creating food type:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to create food type.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Update food type
  const handleUpdateFoodType = async () => {
    if (!foodTypeToEdit?.name.trim()) {
      toast({
        title: 'Error',
        description: 'Food type name is required.',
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
        `/food-types/${foodTypeToEdit.id}`,
        {
          name: foodTypeToEdit.name,
        },
      );
      setAllData((prev) =>
        prev.map((ft) => (ft.id === foodTypeToEdit.id ? response.data : ft)),
      );
      toast({
        title: 'Success',
        description: `Food type "${foodTypeToEdit.name}" updated successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setFoodTypeToEdit(null);
      onEditClose();
    } catch (error) {
      console.error('Error updating food type:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to update food type.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Delete food type
  const handleConfirmDelete = async () => {
    if (!foodTypeToDelete) return;
    setDeletingIds((prev) => [...prev, foodTypeToDelete.id]);
    setIsLoading(true);
    try {
      await axiosInstances.delete(`/food-types/${foodTypeToDelete.id}`);
      setAllData((prev) => prev.filter((ft) => ft.id !== foodTypeToDelete.id));
      toast({
        title: 'Success',
        description: `Food type "${foodTypeToDelete.name}" deleted successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } catch (error) {
      console.error('Error deleting food type:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to delete food type.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setDeletingIds((prev) => prev.filter((id) => id !== foodTypeToDelete.id));
      setFoodTypeToDelete(null);
      onDeleteClose();
      setIsLoading(false);
    }
  };

  // Handle open delete confirmation
  const confirmDelete = (foodTypeId, foodTypeName) => {
    setFoodTypeToDelete({ id: foodTypeId, name: foodTypeName });
    onDeleteOpen();
  };

  // Handle open edit modal
  const handleUpdate = (foodType) => {
    setFoodTypeToEdit({ id: foodType.id, name: foodType.name });
    onEditOpen();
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
            aria-label="Delete food type"
            icon={<DeleteIcon />}
            size="sm"
            colorScheme="red"
            isDisabled={deletingIds.includes(row.original.id) || isLoading}
            onClick={() => confirmDelete(row.original.id, row.original.name)}
          />
          <IconButton
            aria-label="Edit food type"
            icon={<EditIcon />}
            size="sm"
            colorScheme="green"
            isDisabled={isLoading}
            onClick={() => handleUpdate(row.original)}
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
    <>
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
            Add Food Type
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
        </Box>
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
      </Card>

      {/* Create Food Type Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setNewFoodTypeName('');
          onCreateClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create Food Type</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <FormLabel>Name</FormLabel>
              <Input
                value={newFoodTypeName}
                onChange={(e) => setNewFoodTypeName(e.target.value)}
                placeholder="Enter food type name"
                isDisabled={isLoading}
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setNewFoodTypeName('');
                onCreateClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="green"
              onClick={handleCreateFoodType}
              isDisabled={!newFoodTypeName.trim() || isLoading}
              isLoading={isLoading}
            >
              Create
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit Food Type Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setFoodTypeToEdit(null);
          onEditClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Food Type</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <FormLabel>Name</FormLabel>
              <Input
                value={foodTypeToEdit?.name || ''}
                onChange={(e) =>
                  setFoodTypeToEdit((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Enter food type name"
                isDisabled={isLoading}
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setFoodTypeToEdit(null);
                onEditClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleUpdateFoodType}
              isDisabled={!foodTypeToEdit?.name.trim() || isLoading}
              isLoading={isLoading}
            >
              Update
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setFoodTypeToDelete(null);
          onDeleteClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Xác nhận xóa</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              Bạn có chắc muốn xóa loại "{foodTypeToDelete?.name}" không?
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setFoodTypeToDelete(null);
                onDeleteClose();
              }}
              isDisabled={isLoading}
            >
              Hủy
            </Button>
            <Button
              colorScheme="red"
              onClick={handleConfirmDelete}
              isDisabled={!foodTypeToDelete || isLoading}
              isLoading={isLoading}
            >
              Xóa
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
