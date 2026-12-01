import ApiMediaImage from 'components/ApiMediaImage';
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
  FormControl,
  FormLabel,
  Select,
  NumberInput,
  NumberInputField,
  Checkbox,
  HStack,
  Spinner,
} from '@chakra-ui/react';
import * as React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { DeleteIcon, EditIcon, ViewIcon } from '@chakra-ui/icons';
import Card from 'components/card/Card';
import useAxios from 'config/AXIOS_API';
import {
  GoogleMap,
  LoadScript,
  Marker,
  Polyline,
} from '@react-google-maps/api';
import { getDistance } from 'geolib';
import axios from 'axios';

const columnHelper = createColumnHelper();
const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_MAPS_API_KEY;

export default function ReportTable() {
  const [sorting, setSorting] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [allData, setAllData] = React.useState([]);
  const [reload, setReload] = React.useState(0);
  const [pagination, setPagination] = React.useState({
    pageNo: 0,
    pageSize: 10,
    totalPages: 1,
  });
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const axiosInstances = useAxios();
  const [deletingIds, setDeletingIds] = React.useState([]);
  const [reportToDelete, setReportToDelete] = React.useState(null);
  const [reportToUpdate, setReportToUpdate] = React.useState(null);
  const toast = useToast();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const {
    isOpen: isViewOpen,
    onOpen: onViewOpen,
    onClose: onViewClose,
  } = useDisclosure();
  const {
    isOpen: isUpdateOpen,
    onOpen: onUpdateOpen,
    onClose: onUpdateClose,
  } = useDisclosure();
  const [selectedReport, setSelectedReport] = React.useState(null);
  const [updateForm, setUpdateForm] = React.useState({
    status: '',
    deduction: 1,
    lockChef: false,
    refundBooking: false,
  });
  const [selectedImage, setSelectedImage] = React.useState(null);
  const {
    isOpen: isImageZoomOpen,
    onOpen: onImageZoomOpen,
    onClose: onImageZoomClose,
  } = useDisclosure();
  const [locationCoords, setLocationCoords] = React.useState(null);
  const [distance, setDistance] = React.useState(null);
  const [isMapLoading, setIsMapLoading] = React.useState(false);

  React.useEffect(() => {
    const controller = new AbortController();
    const { pageNo, pageSize } = pagination;
    setIsLoading(true);
    axiosInstances.get("/reports", { params: { pageNo, pageSize }, signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const totalPages = Math.max(1, data.totalPages);
        setAllData(data.content);
        setPagination(previous => ({ ...previous, totalPages, pageNo: Math.min(pageNo, totalPages - 1) }));
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setAllData([]);
          toast({ title: "Failed to fetch reports.", status: "error" });
        }
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [axiosInstances, pagination.pageNo, pagination.pageSize, reload, toast]);

  // Geocode location using Geocoding API
  React.useEffect(() => {
    const geocodeLocation = async () => {
      if (!GOOGLE_MAPS_API_KEY || !selectedReport?.bookingDetail?.location) {
        console.log('No location address provided.');
        return;
      }

      setIsMapLoading(true);
      try {
        const response = await axios.get(
          `https://maps.googleapis.com/maps/api/geocode/json`,
          {
            params: {
              address: selectedReport.bookingDetail.location,
              key: GOOGLE_MAPS_API_KEY,
            },
          },
        );

        console.log('Geocoding response:', response.data);

        if (response.data.status === 'OK' && response.data.results.length > 0) {
          const { lat, lng } = response.data.results[0].geometry.location;
          setLocationCoords({ lat, lng });

          // Calculate distance if chef coordinates are available
          if (
            selectedReport.bookingDetail?.chefLatitude &&
            selectedReport.bookingDetail?.chefLongitude
          ) {
            const chefCoords = {
              latitude: selectedReport.bookingDetail.chefLatitude,
              longitude: selectedReport.bookingDetail.chefLongitude,
            };
            const locationCoordsObj = { latitude: lat, longitude: lng };
            const distanceInMeters = getDistance(chefCoords, locationCoordsObj);
            setDistance(distanceInMeters / 1000); // Convert to kilometers
            console.log('Distance calculated:', distanceInMeters / 1000, 'km');
          } else {
            console.log('Chef coordinates missing.');
            toast({
              title: 'Warning',
              description: 'Chef coordinates are missing.',
              status: 'warning',
              duration: 3000,
              isClosable: true,
              position: 'top-right',
            });
          }
        } else {
          console.error('Geocoding failed:', response.data.status);
          toast({
            title: 'Error',
            description: 'Could not geocode the location address.',
            status: 'error',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          });
        }
      } catch (error) {
        console.error('Error geocoding location:', error);
        toast({
          title: 'Error',
          description: 'Failed to geocode the location address.',
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
      } finally {
        setIsMapLoading(false);
      }
    };
    geocodeLocation();
  }, [selectedReport?.bookingDetail?.location]);

  // Delete report
  const handleConfirmDelete = async () => {
    if (!reportToDelete) return;
    setDeletingIds((prev) => [...prev, reportToDelete.id]);
    try {
      await axiosInstances.delete(`/reports/${reportToDelete.id}`);
      setReload(value => value + 1);
      toast({
        title: 'Success',
        description: `Report ID ${reportToDelete.id} deleted successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setReportToDelete(null);
      onDeleteClose();
    } catch (error) {
      console.error('Error deleting report:', error);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to delete report.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Open update modal
  const handleOpenUpdateModal = (report) => {
    setReportToUpdate(report);
    setUpdateForm({
      status: '',
      deduction: 1,
      lockChef: false,
      refundBooking: false,
    });
    onUpdateOpen();
  };

  // Handle form change
  const handleFormChange = (field, value) => {
    setUpdateForm((prev) => ({ ...prev, [field]: value }));
  };

  // Update report status
  const handleConfirmUpdate = async () => {
    if (!reportToUpdate || !updateForm.status) return;
    try {
      const response = await axiosInstances.put(
        `/reports/${reportToUpdate.id}/status`,
        updateForm,
      );
      setAllData((prev) =>
        prev.map((report) =>
          report.id === reportToUpdate.id
            ? { ...report, status: response.data.status }
            : report,
        ),
      );
      toast({
        title: 'Success',
        description: `Report ID ${reportToUpdate.id} status updated successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
      setReportToUpdate(null);
      onUpdateClose();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description:
          error?.response?.data?.message || 'Failed to update status.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // View report details
  const handleViewReport = async (report) => {
    try {
      const response = await axiosInstances.get(`/reports/${report.id}`);
      setSelectedReport(response.data);
      console.log('Report details:', response.data);
    } catch (error) {
      console.error('Error fetching report details:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch report details.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    }
    onViewOpen();
  };

  // Handle open delete confirmation
  const confirmDelete = (reportId) => {
    const report = allData.find((r) => r.id === reportId);
    setReportToDelete(report);
    onDeleteOpen();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  const columns = [
    columnHelper.accessor('id', {
      id: 'id',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          ID
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor((row) => row.reportedBy?.fullName || 'N/A', {
      id: 'reportedBy',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          REPORTED BY
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor((row) => row.reportedChef?.user?.fullName || 'N/A', {
      id: 'reportedChef',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          REPORTED CHEF
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('reason', {
      id: 'reason',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          REASON
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()?.replace(/_/g, ' ') || 'N/A'}
        </Text>
      ),
    }),
    columnHelper.accessor('status', {
      id: 'status',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
          STATUS
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue() || 'N/A'}
        </Text>
      ),
    }),
    columnHelper.accessor('createdAt', {
      id: 'createdAt',
      header: () => (
        <Text
          justifyContent="space-between"
          align="center"
          fontSize={{ sm: '10px', lg: '12px' }}
          color="gray.400"
        >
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
            aria-label={`View details of report ID ${row.original.id}`}
            icon={<ViewIcon />}
            size="sm"
            colorScheme="blue"
            isDisabled={isLoading}
            onClick={() => handleViewReport(row.original)}
          />
          <IconButton
            aria-label={`Update status of report ID ${row.original.id}`}
            icon={<EditIcon />}
            size="sm"
            colorScheme="blue"
            isDisabled={isLoading}
            onClick={() => handleOpenUpdateModal(row.original)}
          />
          <IconButton
            aria-label={`Delete report ID ${row.original.id}`}
            icon={<DeleteIcon />}
            size="sm"
            colorScheme="red"
            isDisabled={isLoading}
            onClick={() => confirmDelete(row.original.id)}
          />
        </Flex>
      ),
    }),
  ];

  const table = useReactTable({
    data: allData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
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
        <Flex px="25px" mb="8px" justifyContent="space-between" align="center">
          <Text
            color={textColor}
            fontSize="22px"
            fontWeight="700"
            lineHeight="100%"
          >
            Reports
          </Text>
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
              ) : allData.length === 0 ? (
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

      {/* View Report Modal */}
      <Modal
        isOpen={isViewOpen}
        onClose={() => {
          setSelectedReport(null);
          setLocationCoords(null);
          setDistance(null);
          setIsMapLoading(false);
          onViewClose();
        }}
      >
        <ModalOverlay />
        <ModalContent maxW="800px">
          <ModalHeader>Report Details</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedReport ? (
              <Box>
                <Text mb="4">
                  <strong>Reported By:</strong>{' '}
                  {selectedReport.reportedBy?.fullName ?? 'N/A'}
                </Text>
                <Text mb="4">
                  <strong>Reported Chef:</strong>{' '}
                  {selectedReport.reportedChef?.user?.fullName ?? 'N/A'}
                </Text>
                <Text mb="4">
                  <strong>Reason:</strong>{' '}
                  {selectedReport.reason?.replace(/_/g, ' ') ?? 'N/A'}
                </Text>
                <Text mb="4">
                  <strong>Reason Detail:</strong>{' '}
                  {selectedReport.reasonDetail ?? 'N/A'}
                </Text>
                <Text mb="4">
                  <strong>Status:</strong> {selectedReport.status ?? 'N/A'}
                </Text>
                <Text mb="4">
                  <strong>Created At:</strong>{' '}
                  {formatDate(selectedReport.createdAt)}
                </Text>
                <Text mb="4">
                  <strong>Booking Detail ID:</strong>{' '}
                  {selectedReport.bookingDetail?.id ?? 'N/A'}
                </Text>

                {/* Booking Detail Table */}
                <Box overflowX="auto" mb="4">
                  <Table variant="simple" size="sm">
                    <Thead>
                      <Tr>
                        <Th>Field</Th>
                        <Th>Value</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      <Tr>
                        <Td>
                          <strong>Location</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.location ?? 'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Chef Coordinates</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.chefLatitude &&
                          selectedReport.bookingDetail?.chefLongitude
                            ? `${selectedReport.bookingDetail.chefLatitude}, ${selectedReport.bookingDetail.chefLongitude}`
                            : 'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Distance</strong>
                        </Td>
                        <Td>
                          {distance !== null
                            ? `${distance * 1000} m`
                            : isMapLoading
                            ? 'Calculating...'
                            : 'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Session Date</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.sessionDate ?? 'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Start Time</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.startTime ?? 'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Status</strong>
                        </Td>
                        <Td>{selectedReport.bookingDetail?.status ?? 'N/A'}</Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Chef Cooking Fee</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.chefCookingFee ??
                            'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Total Price</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.totalPrice ?? 'N/A'}
                        </Td>
                      </Tr>
                      <Tr>
                        <Td>
                          <strong>Images</strong>
                        </Td>
                        <Td>
                          {selectedReport.bookingDetail?.images &&
                          selectedReport.bookingDetail.images.length > 0 ? (
                            <HStack spacing={2}>
                              {selectedReport.bookingDetail.images.map(
                                (image, index) => (
                                  <ApiMediaImage
                                    key={index}
                                    src={image.imageUrl}
                                    alt={`Booking Image ${index + 1}`}
                                    boxSize="100px"
                                    objectFit="cover"
                                    cursor="pointer"
                                    onClick={() => {
                                      setSelectedImage(image.imageUrl);
                                      onImageZoomOpen();
                                    }}
                                  />
                                ),
                              )}
                            </HStack>
                          ) : (
                            <Text color="gray.500">No images available</Text>
                          )}
                        </Td>
                      </Tr>
                    </Tbody>
                  </Table>
                </Box>

                {/* Google Map Display */}
                <Box mb="4">
                  {isMapLoading ? (
                    <Flex justify="center" align="center" height="400px">
                      <Spinner size="xl" />
                    </Flex>
                  ) : selectedReport.bookingDetail?.chefLatitude &&
                    selectedReport.bookingDetail?.chefLongitude &&
                    locationCoords ? (
                    <LoadScript
                      googleMapsApiKey={GOOGLE_MAPS_API_KEY}
                      onError={(error) => {
                        console.error('LoadScript error:', error);
                        toast({
                          title: 'Error',
                          description: 'Failed to load Google Maps.',
                          status: 'error',
                          duration: 3000,
                          isClosable: true,
                          position: 'top-right',
                        });
                      }}
                    >
                      <GoogleMap
                        mapContainerStyle={{ height: '400px', width: '100%' }}
                        center={{
                          lat:
                            (selectedReport.bookingDetail.chefLatitude +
                              locationCoords.lat) /
                            2,
                          lng:
                            (selectedReport.bookingDetail.chefLongitude +
                              locationCoords.lng) /
                            2,
                        }}
                        zoom={13}
                        onLoad={() => console.log('Map loaded successfully')}
                        onError={(error) => console.error('Map error:', error)}
                      >
                        <Marker
                          position={{
                            lat: selectedReport.bookingDetail.chefLatitude,
                            lng: selectedReport.bookingDetail.chefLongitude,
                          }}
                          label="Chef"
                        />
                        <Marker
                          position={locationCoords}
                          label="Booking Location"
                        />
                        <Polyline
                          path={[
                            {
                              lat: selectedReport.bookingDetail.chefLatitude,
                              lng: selectedReport.bookingDetail.chefLongitude,
                            },
                            locationCoords,
                          ]}
                          options={{ strokeColor: '#0000FF' }}
                        />
                      </GoogleMap>
                    </LoadScript>
                  ) : (
                    <Text color="red.500" textAlign="center">
                      Unable to display map: Missing coordinates or geocoding
                      failed.
                    </Text>
                  )}
                </Box>
              </Box>
            ) : (
              <Text>No report selected.</Text>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              onClick={() => {
                setSelectedReport(null);
                setLocationCoords(null);
                setDistance(null);
                setIsMapLoading(false);
                onViewClose();
              }}
            >
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setReportToDelete(null);
          onDeleteClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirm Deletion</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              Are you sure you want to delete report ID {reportToDelete?.id}?
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setReportToDelete(null);
                onDeleteClose();
              }}
            >
              Cancel
            </Button>
            <Button
              colorScheme="red"
              onClick={handleConfirmDelete}
              isDisabled={!reportToDelete}
            >
              Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={isUpdateOpen}
        onClose={() => {
          setReportToUpdate(null);
          onUpdateClose();
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Report Status</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl isRequired mb="4">
              <FormLabel>Status</FormLabel>
              <Select
                placeholder="Select status"
                value={updateForm.status}
                onChange={(e) => handleFormChange('status', e.target.value)}
              >
                <option value="HANDLED">Handled</option>
                <option value="REJECTED">Rejected</option>
              </Select>
            </FormControl>
            {updateForm.status === 'HANDLED' && (
              <>
                <FormControl mb="4">
                  <FormLabel>Reputation Deduction</FormLabel>
                  <NumberInput
                    min={0}
                    value={updateForm.deduction}
                    onChange={(value) =>
                      handleFormChange('deduction', parseInt(value) || 0)
                    }
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>
                <FormControl mb="4">
                  <Checkbox
                    isChecked={updateForm.lockChef}
                    onChange={(e) =>
                      handleFormChange('lockChef', e.target.checked)
                    }
                  >
                    Lock Chef Account
                  </Checkbox>
                </FormControl>
                <FormControl mb="4">
                  <Checkbox
                    isChecked={updateForm.refundBooking}
                    onChange={(e) =>
                      handleFormChange('refundBooking', e.target.checked)
                    }
                  >
                    Refund Booking
                  </Checkbox>
                </FormControl>
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              mr={3}
              onClick={() => {
                setReportToUpdate(null);
                onUpdateClose();
              }}
            >
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleConfirmUpdate}
              isDisabled={!updateForm.status}
            >
              Update
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Image Zoom Modal */}
      <Modal
        isOpen={isImageZoomOpen}
        onClose={() => {
          setSelectedImage(null);
          onImageZoomClose();
        }}
        size="xl"
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Image Preview</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedImage ? (
              <ApiMediaImage
                src={selectedImage}
                alt="Zoomed Image"
                maxW="100%"
                maxH="70vh"
                objectFit="contain"
                mx="auto"
              />
            ) : (
              <Text>No image selected.</Text>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="gray"
              onClick={() => {
                setSelectedImage(null);
                onImageZoomClose();
              }}
            >
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
