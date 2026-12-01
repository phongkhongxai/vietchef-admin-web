import { DeleteIcon, EditIcon } from '@chakra-ui/icons';
import {
  Button,
  Card,
  Flex,
  FormControl,
  FormLabel,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Switch,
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
import useAxios from 'config/AXIOS_API';
import React, { useEffect, useState } from 'react';

const columnHelper = createColumnHelper();

export default function ContentFilter() {
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const [allData, setAllData] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [newWordData, setNewWordData] = useState({
    word: '',
    language: '',
    active: true,
  });
  const [updateWordData, setUpdateWordData] = useState({
    word: '',
    language: '',
    active: true,
  });
  const [wordToDelete, setWordToDelete] = useState(null);
  const [wordToUpdate, setWordToUpdate] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingIds, setDeletingIds] = useState([]);
  const [deletedWordIds, setDeletedWordIds] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const axiosInstances = useAxios();
  const {
    isOpen: isCreateOpen,
    onOpen: onCreateOpen,
    onClose: onCreateClose,
  } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const {
    isOpen: isUpdateOpen,
    onOpen: onUpdateOpen,
    onClose: onUpdateClose,
  } = useDisclosure();
  const toast = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstances.get(
        '/content-filter/profanity-words/details',
      );
      const data = Array.isArray(response.data) ? response.data : [];
      setAllData(data);
      setPagination((prev) => ({
        ...prev,
        totalPages: Math.ceil(data.length / prev.pageSize),
      }));
      const start = pagination.pageNo * pagination.pageSize;
      const end = start + pagination.pageSize;
      setTableData(data.slice(start, end));
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch words',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const start = pagination.pageNo * pagination.pageSize;
    const end = start + pagination.pageSize;
    setTableData(allData.slice(start, end));
    setPagination((prev) => ({
      ...prev,
      totalPages: Math.ceil(allData.length / prev.pageSize),
    }));
  }, [pagination.pageNo, pagination.pageSize, allData]);

  const handleAddWord = async () => {
    if (!newWordData.word.trim() || !newWordData.language) {
      toast({
        title: 'Error',
        description: 'Word and language are required',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    try {
      setIsLoading(true);
      await axiosInstances.post('/content-filter/profanity-words', newWordData);
      await fetchData(); // Fetch fresh data after adding
      toast({
        title: 'Success',
        description: `Word "${newWordData.word}" added successfully`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setNewWordData({ word: '', language: '', active: true });
      onCreateClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add word',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateWord = async () => {
    if (!updateWordData.word.trim() || !updateWordData.language) {
      toast({
        title: 'Error',
        description: 'Word and language are required',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }
    if (!wordToUpdate) return;
    try {
      setIsLoading(true);
      await axiosInstances.put(
        `/content-filter/profanity-words/${wordToUpdate.id}`,
        updateWordData,
      );
      await fetchData(); // Fetch fresh data after updating
      toast({
        title: 'Success',
        description: `Word "${updateWordData.word}" updated successfully`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setUpdateWordData({ word: '', language: '', active: true });
      setWordToUpdate(null);
      onUpdateClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update word',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenUpdateModal = (word) => {
    setWordToUpdate(word);
    setUpdateWordData({
      word: word.word || '',
      language: word.language || '',
      active: word.active ?? true,
    });
    onUpdateOpen();
  };

  const handleDeleteWord = async () => {
    if (!wordToDelete) return;
    try {
      setIsLoading(true);
      const id = wordToDelete
      setDeletingIds((prev) => [...prev, id]);
      await axiosInstances.delete(
        `/content-filter/profanity-words/id/${id}`,
      );
      setDeletedWordIds((prev) => [...prev, wordToDelete]);
      await fetchData(); // Fetch fresh data after deleting
      toast({
        title: 'Success',
        description: `Word deleted successfully`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setWordToDelete(null);
      onDeleteClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete word',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
      setDeletingIds((prev) => prev.filter((id) => id !== wordToDelete));
    }
  };

  const columns = [
    columnHelper.accessor('word', {
      id: 'word',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          WORD
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue() || 'N/A'}
        </Text>
      ),
      minWidth: 120,
    }),
    columnHelper.accessor('language', {
      id: 'language',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          LANGUAGE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue() || 'N/A'}
        </Text>
      ),
      minWidth: 120,
    }),
    columnHelper.accessor('active', {
      id: 'active',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          ACTIVE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue() ? 'Yes' : 'No'}
        </Text>
      ),
      minWidth: 120,
    }),
    columnHelper.accessor('createdAt', {
      id: 'createdAt',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          CREATED AT
        </Text>
      ),
      cell: (info) => {
        const date = new Date(info.getValue());
        return (
          <Text color={textColor} fontSize="sm" fontWeight="700">
            {isNaN(date.getTime()) ? 'N/A' : date.toLocaleString()}
          </Text>
        );
      },
      minWidth: 120,
    }),
    columnHelper.accessor('updatedAt', {
      id: 'updatedAt',
      header: () => (
        <Text fontSize="12px" color="gray.400">
          UPDATED AT
        </Text>
      ),
      cell: (info) => {
        const date = new Date(info.getValue());
        return (
          <Text color={textColor} fontSize="sm" fontWeight="700">
            {isNaN(date.getTime()) ? 'N/A' : date.toLocaleString()}
          </Text>
        );
      },
      minWidth: 120,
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
          {!deletedWordIds.includes(row.original.id) && (
            <>
              <IconButton
                aria-label="Edit word"
                icon={<EditIcon />}
                size="sm"
                colorScheme="blue"
                isDisabled={deletingIds.includes(row.original.id)}
                onClick={() => handleOpenUpdateModal(row.original)}
              />
              <IconButton
                aria-label="Delete word"
                icon={<DeleteIcon />}
                size="sm"
                colorScheme="red"
                isDisabled={deletingIds.includes(row.original.id)}
                onClick={() => {
                  setWordToDelete(row.original.id);
                  onDeleteOpen();
                }}
              />
            </>
          )}
        </Flex>
      ),
      minWidth: 100,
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
      pageNo: Math.max(0, prev.pageNo - 1),
    }));
  };

  const handleNextPage = () => {
    setPagination((prev) => ({
      ...prev,
      pageNo: Math.min(prev.totalPages - 1, prev.pageNo + 1),
    }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({
      ...prev,
      pageNo: page,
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
    <Card p="4">
      <Flex justify="space-between" align="center" mb="4">
        <Text fontSize="xl" fontWeight="bold" color={textColor}>
          List of Inappropriate Words
        </Text>
        <Button
          colorScheme="green"
          onClick={onCreateOpen}
          isLoading={isLoading}
        >
          Add Word
        </Button>
      </Flex>

      {isLoading && <Text>Loading...</Text>}
      {!isLoading && tableData.length === 0 && <Text>No data available</Text>}
      {!isLoading && tableData.length > 0 && (
        <Table variant="simple" size="md">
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
      )}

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
            isDisabled={pagination.pageNo === 0 || isLoading}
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
                  isDisabled={isLoading}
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
          >
            Next
          </Button>
        </Flex>
      </Flex>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setNewWordData({ word: '', language: '', active: true });
          onCreateClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add New Inappropriate Word</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb="4">
              <FormLabel>Word</FormLabel>
              <Input
                value={newWordData.word}
                onChange={(e) =>
                  setNewWordData((prev) => ({
                    ...prev,
                    word: e.target.value,
                  }))
                }
                placeholder="Enter new word"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Language</FormLabel>
              <Select
                value={newWordData.language}
                onChange={(e) =>
                  setNewWordData((prev) => ({
                    ...prev,
                    language: e.target.value,
                  }))
                }
                placeholder="Select language"
                isDisabled={isLoading}
              >
                <option value="en">English (en)</option>
                <option value="vi">Vietnamese (vi)</option>
              </Select>
            </FormControl>
            <FormControl display="flex" alignItems="center">
              <FormLabel mb="0">Active</FormLabel>
              <Switch
                isChecked={newWordData.active}
                onChange={(e) =>
                  setNewWordData((prev) => ({
                    ...prev,
                    active: e.target.checked,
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
                setNewWordData({ word: '', language: '', active: true });
                onCreateClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="green"
              onClick={handleAddWord}
              isDisabled={
                !newWordData.word.trim() || !newWordData.language || isLoading
              }
              isLoading={isLoading}
            >
              Add
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal
        isOpen={isUpdateOpen}
        onClose={() => {
          setUpdateWordData({ word: '', language: '', active: true });
          setWordToUpdate(null);
          onUpdateClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Inappropriate Word</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb="4">
              <FormLabel>Word</FormLabel>
              <Input
                value={updateWordData.word}
                onChange={(e) =>
                  setUpdateWordData((prev) => ({
                    ...prev,
                    word: e.target.value,
                  }))
                }
                placeholder="Enter updated word"
                isDisabled={isLoading}
              />
            </FormControl>
            <FormControl mb="4">
              <FormLabel>Language</FormLabel>
              <Select
                value={updateWordData.language}
                onChange={(e) =>
                  setUpdateWordData((prev) => ({
                    ...prev,
                    language: e.target.value,
                  }))
                }
                placeholder="Select language"
                isDisabled={isLoading}
              >
                <option value="en">English (en)</option>
                <option value="vi">Vietnamese (vi)</option>
              </Select>
            </FormControl>
            <FormControl display="flex" alignItems="center">
              <FormLabel mb="0">Active</FormLabel>
              <Switch
                isChecked={updateWordData.active}
                onChange={(e) =>
                  setUpdateWordData((prev) => ({
                    ...prev,
                    active: e.target.checked,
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
                setUpdateWordData({ word: '', language: '', active: true });
                setWordToUpdate(null);
                onUpdateClose();
              }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleUpdateWord}
              isDisabled={
                !updateWordData.word.trim() ||
                !updateWordData.language ||
                isLoading
              }
              isLoading={isLoading}
            >
              Update
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirm Deletion</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>Are you sure you want to delete the word?</Text>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={onDeleteClose}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              colorScheme="red"
              onClick={handleDeleteWord}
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
