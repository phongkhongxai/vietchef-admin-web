import { CheckIcon, CloseIcon, DeleteIcon, ViewIcon } from '@chakra-ui/icons';
import {
  Box,
  Button,
  Card,
  Flex,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  useDisclosure,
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

export default function WalletRequest() {
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const [tableData, setTableData] = useState([]);
  const [allData, setAllData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const {
    isOpen: isViewOpen,
    onOpen: onViewOpen,
    onClose: onViewClose,
  } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  const axiosInstances = useAxios();

  const fetchData = async () => {
    try {
      const response = await axiosInstances.get('/wallet-requests');
      const data = response.data;
      setAllData(data);
      setPagination((prev) => ({
        ...prev,
        totalPages: Math.ceil(data.length / prev.pageSize),
      }));
      const start = pagination.pageNo * pagination.pageSize;
      const end = start + pagination.pageSize;
      setTableData(data.slice(start, end));
      console.log('Data fetched successfully:', response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    const start = pagination.pageNo * pagination.pageSize;
    const end = start + pagination.pageSize;
    setTableData(allData.slice(start, end));
    setPagination((prev) => ({
      ...prev,
      totalPages: Math.ceil(allData.length / prev.pageSize),
    }));
  }, [pagination.pageNo, pagination.pageSize, allData]);

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await axiosInstances.put(`/wallet-requests/${id}/approve`);
      setAllData((prevData) =>
        prevData.map((item) =>
          item.id === id ? { ...item, status: 'APPROVED' } : item,
        ),
      );
      const start = pagination.pageNo * pagination.pageSize;
      const end = start + pagination.pageSize;
      setTableData(allData.slice(start, end));
      console.log('Request approved successfully');
    } catch (error) {
      console.error('Error approving request:', error.response?.data);
      console.error('Status:', error.response?.status);
    }
  };

  const handleReject = async (id) => {
    try {
      const reason = window.prompt('Reason for rejecting this request');
      if (!reason?.trim()) return;
      await axiosInstances.put(`/wallet-requests/${id}/reject`, null, { params: { reason: reason.trim() } });
      setAllData((prevData) =>
        prevData.map((item) =>
          item.id === id ? { ...item, status: 'REJECTED' } : item,
        ),
      );
      const start = pagination.pageNo * pagination.pageSize;
      const end = start + pagination.pageSize;
      setTableData(allData.slice(start, end));
      console.log('Request rejected successfully');
    } catch (error) {
      console.error('Error rejecting request:', error.response?.data);
      console.error('Status:', error.response?.status);
    }
  };

  const handleView = async (id) => {
    try {
      const response = await axiosInstances.get(`/wallet-requests/${id}`);
      setSelectedRequest(response.data);
      onViewOpen();
      console.log('Request details:', response.data);
    } catch (error) {
      console.error('Error fetching request details:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await axiosInstances.delete(`/wallet-requests/${deleteId}`);
      setAllData((prevData) => prevData.filter((item) => item.id !== deleteId));
      const start = pagination.pageNo * pagination.pageSize;
      const end = start + pagination.pageSize;
      setTableData(allData.slice(start, end));
      setPagination((prev) => ({
        ...prev,
        totalPages: Math.ceil(allData.length / prev.pageSize),
      }));
      console.log('Request deleted successfully');
      onDeleteClose();
    } catch (error) {
      console.error('Error deleting request:', error);
    }
  };

  const openDeleteModal = (id) => {
    setDeleteId(id);
    onDeleteOpen();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  const columns = [
    columnHelper.accessor('userId', {
      id: 'userId',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          USER ID
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('amount', {
      id: 'amount',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          AMOUNT
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('note', {
      id: 'note',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          NOTE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('requestType', {
      id: 'requestType',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          REQUEST TYPE
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('status', {
      id: 'status',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          STATUS
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('createdAt', {
      id: 'createdAt',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          CREATED AT
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {formatDate(info.getValue())}
        </Text>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          ACTIONS
        </Text>
      ),
      cell: (info) => {
        const status = info.row.original.status;
        return (
          <Flex gap="2">
            {status !== 'APPROVED' && status !== 'REJECTED' && (
              <>
                <Button
                  colorScheme="green"
                  size="sm"
                  onClick={() => handleApprove(info.row.original.id)}
                >
                  <CheckIcon />
                </Button>
                <Button
                  colorScheme="yellow"
                  size="sm"
                  onClick={() => handleReject(info.row.original.id)}
                >
                  <CloseIcon />
                </Button>
              </>
            )}
            <Button
              colorScheme="blue"
              size="sm"
              onClick={() => handleView(info.row.original.id)}
            >
              <ViewIcon />
            </Button>
            <Button
              colorScheme="red"
              size="sm"
              onClick={() => openDeleteModal(info.row.original.id)}
            >
              <DeleteIcon />
            </Button>
          </Flex>
        );
      },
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

  return (
    <Card
      flexDirection="column"
      w="100%"
      px="0px"
      overflowX={{ sm: 'scroll', lg: 'hidden' }}
    >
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
            {Array.from({ length: pagination.totalPages }, (_, index) => (
              <Button
                key={index}
                onClick={() => handlePageChange(index)}
                colorScheme={pagination.pageNo === index ? 'blue' : 'gray'}
                size="sm"
              >
                {index + 1}
              </Button>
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

      {/* View Modal */}
      <Modal isOpen={isViewOpen} onClose={onViewClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Request Details</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedRequest && (
              <Box>
                <Text>
                  <strong>User ID:</strong> {selectedRequest.userId}
                </Text>
                <Text>
                  <strong>Amount:</strong> {selectedRequest.amount}
                </Text>
                <Text>
                  <strong>Note:</strong> {selectedRequest.note}
                </Text>
                <Text>
                  <strong>Request Type:</strong> {selectedRequest.requestType}
                </Text>
                <Text>
                  <strong>Status:</strong> {selectedRequest.status}
                </Text>
                <Text>
                  <strong>Created At:</strong> {formatDate(selectedRequest.createdAt)}
                </Text>
              </Box>
            )}
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" onClick={onViewClose}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirm Deletion</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>Are you sure you want to delete this request?</Text>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="red" mr={3} onClick={handleDelete}>
              Confirm
            </Button>
            <Button variant="ghost" onClick={onDeleteClose}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Card>
  );
}
