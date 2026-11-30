// src/LeaveManagement.js
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import LeaveReq from '../../components/popup/LeaveReq';
import { useDispatch, useSelector } from 'react-redux';
import { getallEmpLeaves, setStatusofLeave } from '../../redux/actions/leaveAction';
import AgGridTable from '../../components/common/AgGridTable';

const AllLeaveRequest = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [loadError, setLoadError] = useState('');

  const dispatch = useDispatch();
  const { leaves, refresh } = useSelector(state => state.leaves);
  const leaveList = Array.isArray(leaves) ? leaves : [];
  
  const loadLeaves = useCallback(async () => {
    setLoadError('');
    try {
      await dispatch(getallEmpLeaves());
    } catch {
      setLoadError('Unable to load leave requests. Please try again.');
    }
  }, [dispatch]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves, refresh]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleItemsPerPageChange = (event) => {
    setItemsPerPage(Number(event.target.value));
  };

  const handleViewClick = useCallback((leave) => {
    setSelectedLeave(leave);
    setPopupVisible(true);
  }, []);

  const handleClosePopup = useCallback(() => {
    setPopupVisible(false);
    setSelectedLeave(null);
  }, []);

  const handleStatusChange = async (status) => {
    if (!selectedLeave || selectedLeave.status !== 'Pending') {
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const fromDate = new Date(selectedLeave.startDate);
    fromDate.setHours(0, 0, 0, 0);

    if (fromDate < today) {
      return;
    }

    const updatedLeave = { leaveId: selectedLeave._id, empId: selectedLeave.empId, status };
    await dispatch(setStatusofLeave(updatedLeave));
    handleClosePopup();
  };

  const ActionCellRenderer = useCallback(
    (props) => (
      <button
        type="button"
        className="text-blue-700 hover:text-blue-900 text-lg cursor-pointer"
        onClick={() => handleViewClick(props.data)}
        title="View Details"
      >
        <i className="fas fa-eye"></i>
      </button>
    ),
    [handleViewClick]
  );

  const columnDefs = useMemo(
    () => [
      { headerName: 'Name', field: 'fullName', minWidth: 150 },
      { headerName: 'Leave Type', field: 'type', minWidth: 130 },
      {
        headerName: 'Leave From',
        valueGetter: (params) => new Date(params.data?.startDate).toLocaleDateString(),
        minWidth: 130,
      },
      {
        headerName: 'Leave To',
        valueGetter: (params) => new Date(params.data?.endDate).toLocaleDateString(),
        minWidth: 130,
      },
      {
        headerName: 'No. of Days',
        valueGetter: (params) => {
          const start = new Date(params.data?.startDate);
          const end = new Date(params.data?.endDate);
          return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        },
        minWidth: 120,
      },
      {
        headerName: 'Reason',
        valueGetter: (params) => {
          const reason = params.data?.reason || '';
          return reason.length > 30 ? reason.substring(0, 30) + '...' : reason;
        },
        minWidth: 200,
      },
      {
        headerName: 'Status',
        field: 'status',
        cellClass: (params) => {
          const status = params.value;
          if (status === 'Approved') return 'text-green-600';
          if (status === 'Pending') return 'text-yellow-600';
          return 'text-red-600';
        },
        minWidth: 120,
      },
      {
        headerName: 'Action',
        field: 'actions',
        cellRenderer: 'actionCellRenderer',
        sortable: false,
        filter: false,
        minWidth: 100,
      },
      {
  headerName: 'Status',
  field: 'status',
  minWidth: 130,
  cellRenderer: (params) => {
    const status = params.value;

    const styles = {
      Approved: 'bg-green-100 text-green-700',
      Pending: 'bg-yellow-100 text-yellow-700',
      Rejected: 'bg-red-100 text-red-700',
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          styles[status] || 'bg-slate-100 text-slate-700'
        }`}
      >
        {status}
      </span>
    );
  },
}
    ],
    [ActionCellRenderer]
  );

  // Filter leaves data
  const filteredData = leaveList.filter(leave =>
    String(leave.fullName || '').toLowerCase().includes(searchTerm.toLowerCase())
    || String(leave.empId || '').includes(searchTerm)
  );

  return (
  <div className="p-4 bg-slate-50 min-h-screen">

    {/* Header */}
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-4">

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">

        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Leave Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage employee leave requests and approvals.
          </p>
        </div>

        <div className="flex gap-2">

          <div className="bg-yellow-50 border border-yellow-100 rounded-lg px-4 py-2">
            <p className="text-xs text-yellow-600">
              Pending
            </p>

            <h3 className="text-lg font-bold text-yellow-700">
              {leaveList.filter(x => x.status === 'Pending').length}
            </h3>
          </div>

          <div className="bg-green-50 border border-green-100 rounded-lg px-4 py-2">
            <p className="text-xs text-green-600">
              Approved
            </p>

            <h3 className="text-lg font-bold text-green-700">
              {leaveList.filter(x => x.status === 'Approved').length}
            </h3>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-lg px-4 py-2">
            <p className="text-xs text-red-600">
              Rejected
            </p>

            <h3 className="text-lg font-bold text-red-700">
              {leaveList.filter(x => x.status === 'Rejected').length}
            </h3>
          </div>

        </div>

      </div>

    </div>


    {/* Table */}
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

      {loadError && (
        <div className="m-4 flex items-center justify-between gap-3 rounded-lg bg-red-50 border border-red-100 p-3 text-sm text-red-700" role="alert">
          <span>{loadError}</span>
          <button type="button" onClick={loadLeaves} className="font-semibold hover:underline">
            Retry
          </button>
        </div>
      )}

      <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center">

        <div>
          <h2 className="font-semibold text-slate-800">
            Leave Requests
          </h2>

          <p className="text-sm text-slate-500">
            Review and manage employee leave applications.
          </p>
        </div>

      </div>

      <AgGridTable
        rowData={filteredData}
        columnDefs={columnDefs}
        gridOptions={{
          animateRows: true,
          rowHeight: 55,
          headerHeight: 55,
          defaultColDef: {
            flex: 1,
            minWidth: 120,
            sortable: true,
            filter: true,
            resizable: true,
            floatingFilter: true,
          },
        }}
        onGridReady={(params) => params.api.sizeColumnsToFit()}
        components={{
          actionCellRenderer: ActionCellRenderer,
        }}
        pagination={true}
        paginationPageSize={itemsPerPage}
        overlayNoRowsTemplate="<span>No leave requests found</span>"
        style={{ height: 460 }}
        className="rounded-xl"
      />

    </div>

    {/* Popup */}
    {popupVisible && selectedLeave && (
      <LeaveReq
        selectedLeave={selectedLeave}
        handleClosePopup={handleClosePopup}
        handleStatusChange={handleStatusChange}
      />
    )}

  </div>
);
};

export default AllLeaveRequest;
