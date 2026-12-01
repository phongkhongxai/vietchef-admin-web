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
  NumberInput,
  NumberInputField,
  Switch,
  Select,
} from '@chakra-ui/react';
import * as React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { DeleteIcon, EditIcon } from '@chakra-ui/icons';
import Card from 'components/card/Card';
import useAxios from 'config/AXIOS_API';

const columnHelper = createColumnHelper();

export default function ReviewTable() {
  const [sorting, setSorting] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [allData, setAllData] = React.useState([]);
  const [tableData, setTableData] = React.useState([]);
  const [pagination, setPagination] = React.useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const axiosInstances = useAxios();
  //   const [deletingIds, setDeletingIds] = React.useState([]);
  //   const [criterionToDelete, setCriterionToDelete] = React.useState(null);
  const [criterionToEdit, setCriterionToEdit] = React.useState(null);
  const [newCriterion, setNewCriterion] = React.useState({
    name: '',
    description: '',
    weight: 0.1,
    isActive: true,
    displayOrder: 1,
  });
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
  //   const {
  //     isOpen: isDeleteOpen,
  //     onOpen: onDeleteOpen,
  //     onClose: onDeleteClose,
  //   } = useDisclosure();

  // Fetch review criteria
  React.useEffect(() => {
    const fetchCriteria = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstances.get('/review-criteria');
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
        console.error('Error fetching review criteria:', error.response?.data);
        toast({
          title: 'Error',
          description: 'Failed to fetch review criteria.',
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchCriteria();
  }, []);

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

  // Create review criterion
  const handleCreateCriterion = async () => {
    if (
      !newCriterion.name.trim() ||
      !newCriterion.description.trim() ||
      newCriterion.weight <= 0
    ) {
      toast({
        title: 'Error',
        description: 'Name, description, and valid weight are required.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await axiosInstances.post(
        '/review-criteria',
        newCriterion,
      );
      setAllData((prev) => [...prev, response.data]);
      toast({
        title: 'Success',
        description: `Criterion "${newCriterion.name}" created successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setNewCriterion({
        name: '',
        description: '',
        weight: 0.1,
        isActive: true,
        displayOrder: 1,
      });
      onCreateClose();
    } catch (error) {
      console.error('Error creating criterion:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to create criterion.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Update review criterion
  const handleUpdateCriterion = async () => {
    if (
      !criterionToEdit?.name.trim() ||
      !criterionToEdit?.description.trim() ||
      criterionToEdit?.weight <= 0
    ) {
      toast({
        title: 'Error',
        description: 'Name, description, and valid weight are required.',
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
        `/review-criteria/${criterionToEdit.criteriaId}`,
        criterionToEdit,
      );
      setAllData((prev) =>
        prev.map((item) =>
          item.criteriaId === criterionToEdit.criteriaId ? response.data : item,
        ),
      );
      toast({
        title: 'Success',
        description: `Criterion "${criterionToEdit.name}" updated successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setCriterionToEdit(null);
      onEditClose();
    } catch (error) {
      console.error('Error updating criterion:', error.response?.data);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to update criterion.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Delete review criterion
  //   const handleConfirmDelete = async () => {
  //     if (!criterionToDelete) return;
  //     setDeletingIds((prev) => [...prev, criterionToDelete.criteriaId]);
  //     try {
  //       await axiosInstances.delete(
  //         `/review-criteria/${criterionToDelete.criteriaId}`,
  //       );
  //       setTableData((prev) =>
  //         prev.filter((item) => item.criteriaId !== criterionToDelete.criteriaId),
  //       );
  //       toast({
  //         title: 'Success',
  //         description: `Criterion "${criterionToDelete.name}" deleted successfully.`,
  //         status: 'success',
  //         duration: 3000,
  //         isClosable: true,
  //         position: 'top-right',
  //       });
  //     } catch (error) {
  //       console.error('Error deleting criterion:', error);
  //       toast({
  //         title: 'Error',
  //         description:
  //           error?.response?.data?.message || 'Failed to delete criterion.',
  //         status: 'error',
  //         duration: 3000,
  //         isClosable: true,
  //         position: 'top-right',
  //       });
  //     } finally {
  //       setDeletingIds((prev) =>
  //         prev.filter((id) => id !== criterionToDelete.criteriaId),
  //       );
  //       setCriterionToDelete(null);
  //       onDeleteClose();
  //     }
  //   };

  // Handle open delete confirmation
  //   const confirmDelete = (criterionId, criterionName) => {
  //     setCriterionToDelete({ criteriaId: criterionId, name: criterionName });
  //     onDeleteOpen();
  //   };

  // Handle open edit modal
  const handleUpdate = (criterion) => {
    setCriterionToEdit({ ...criterion });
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
    columnHelper.accessor('description', {
      id: 'description',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          DESCRIPTION
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('weight', {
      id: 'weight',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          WEIGHT
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue().toFixed(2)}
        </Text>
      ),
    }),
    columnHelper.accessor('displayOrder', {
      id: 'displayOrder',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          DISPLAY ORDER
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('isActive', {
      id: 'isActive',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          ACTIVE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue() ? 'Active' : 'Inactive'}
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
            aria-label="Edit criterion"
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
            Add Criterion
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
        {/* Pagination Controls */}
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

      {/* Create Criterion Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setNewCriterion({
            name: '',
            description: '',
            weight: 0.1,
            isActive: true,
            displayOrder: 1,
          });
          onCreateClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create Review Criterion</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb="4">
              <FormLabel>Name</FormLabel>
              <Input
                value={newCriterion.name}
                onChange={(e) =>
                  setNewCriterion((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Enter criterion name"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Description</FormLabel>
              <Input
                value={newCriterion.description}
                onChange={(e) =>
                  setNewCriterion((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Enter description"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Weight</FormLabel>
              <NumberInput
                min={0}
                max={1}
                step={0.05}
                value={newCriterion.weight}
                onChange={(valueString) =>
                  setNewCriterion((prev) => ({
                    ...prev,
                    weight: parseFloat(valueString) || 0,
                  }))
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Display Order</FormLabel>
              <NumberInput
                min={1}
                value={newCriterion.displayOrder}
                onChange={(valueString) =>
                  setNewCriterion((prev) => ({
                    ...prev,
                    displayOrder: parseInt(valueString) || 1,
                  }))
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>
            <FormControl display="flex" alignItems="center">
              <FormLabel mb="0">Active</FormLabel>
              <Switch
                isChecked={newCriterion.isActive}
                onChange={(e) =>
                  setNewCriterion((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
                isDisabled={isLoading}
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setNewCriterion({
                  name: '',
                  description: '',
                  weight: 0.1,
                  isActive: true,
                  displayOrder: 1,
                });
                onCreateClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="green"
              onClick={handleCreateCriterion}
              isDisabled={
                !newCriterion.name.trim() ||
                !newCriterion.description.trim() ||
                newCriterion.weight <= 0 ||
                isLoading
              }
              isLoading={isLoading}
            >
              Create
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit Criterion Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setCriterionToEdit(null);
          onEditClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Review Criterion</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb="4">
              <FormLabel>Name</FormLabel>
              <Input
                value={criterionToEdit?.name || ''}
                onChange={(e) =>
                  setCriterionToEdit((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Enter criterion name"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Description</FormLabel>
              <Input
                value={criterionToEdit?.description || ''}
                onChange={(e) =>
                  setCriterionToEdit((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Enter description"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Weight</FormLabel>
              <NumberInput
                min={0}
                max={1}
                step={0.05}
                value={criterionToEdit?.weight || 0}
                onChange={(valueString) =>
                  setCriterionToEdit((prev) => ({
                    ...prev,
                    weight: parseFloat(valueString) || 0,
                  }))
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Display Order</FormLabel>
              <NumberInput
                min={1}
                value={criterionToEdit?.displayOrder || 1}
                onChange={(valueString) =>
                  setCriterionToEdit((prev) => ({
                    ...prev,
                    displayOrder: parseInt(valueString) || 1,
                  }))
                }
                isDisabled={isLoading}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>
            <FormControl display="flex" alignItems="center">
              <FormLabel mb="0">Active</FormLabel>
              <Switch
                isChecked={criterionToEdit?.isActive || false}
                onChange={(e) =>
                  setCriterionToEdit((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
                isDisabled={isLoading}
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setCriterionToEdit(null);
                onEditClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleUpdateCriterion}
              isDisabled={
                !criterionToEdit?.name.trim() ||
                !criterionToEdit?.description.trim() ||
                criterionToEdit?.weight <= 0 ||
                isLoading
              }
              isLoading={isLoading}
            >
              Update
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      {/* <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setCriterionToDelete(null);
          onDeleteClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Xác nhận xóa</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              Bạn có chắc muốn xóa tiêu chí "{criterionToDelete?.name}" không?
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setCriterionToDelete(null);
                onDeleteClose();
              }}
            >
              Hủy
            </Button>
            <Button
              colorScheme="red"
              onClick={handleConfirmDelete}
              isDisabled={!criterionToDelete}
            >
              Xóa
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal> */}
    </>
  );
}
