import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { help } from "../../redux/actions";
import { auth } from "../../services";
import logo from '../../asset/logo.png';
import { getAdmininfo } from "../../redux/actions/adminAction";
import { getAdminNotifications, deleteAdminNotification } from "../../redux/actions/employeeActions";
import { jwtDecode } from "jwt-decode";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isSidebarOpen = useSelector((state) => !state.sidebar.isSidebarOpen);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isNotifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const token = localStorage.getItem('token') || '';

  const decode = jwtDecode(token);
  const [adminInfo, setAdminInfo] = useState({});
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const handleLogout = async () => {

    try {
      setLoading(true);
      const res = await dispatch(auth.logout());
      if (res.code === 200) {
        localStorage.removeItem('token');
        window.location.href = '/';
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch admin details from backend
    const fetchAdmin = async () => {
      const res = await dispatch(getAdmininfo(decode?.email));

      console.log(res);
      if (res?.code === 200) {
        setAdminInfo(res?.data);
      }
    };
    fetchAdmin();
  }, []);

  const fetchNotifications = async () => {
    const res = await dispatch(getAdminNotifications());
    if (res?.code === 200 && Array.isArray(res.data)) {
      setNotifications(res.data);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleDeleteNotification = async (id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
    await dispatch(deleteAdminNotification(id));
  };

  const handleViewEmployeeDetail = (empId) => {
    setNotifOpen(false);
    navigate(`/dashboard/employee/viewinfo?empId=${encodeURIComponent(empId)}`);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target)
      ) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="px-6 h-16 flex items-center justify-between">

        {/* Left Section */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => dispatch(help.toggleSidebar())}
            className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition"
          >
            <i className="fas fa-bars text-gray-600"></i>
          </button>

          <Link to="/" className="flex items-center gap-3">
            <img
              src={logo}
              alt="Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-sm"
            />

            <div>
              <h1 className="font-bold text-gray-800 text-lg">
                MindNerves
              </h1>
              <p className="text-xs text-gray-500">
                Employee Management
              </p>
            </div>
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">

          {/* Search */}
          {/* <div className="hidden md:flex items-center bg-gray-100 rounded-lg px-3 py-2 w-72">
        <i className="fas fa-search text-gray-400"></i>
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent outline-none ml-2 w-full text-sm"
        />
      </div> */}

          {/* Notification */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                const next = !isNotifOpen;
                setNotifOpen(next);
                if (next) fetchNotifications();
              }}
              className="relative w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition"
            >
              <i className="fas fa-bell text-gray-600"></i>

              {notifications.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {notifications.length > 99 ? '99+' : notifications.length}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                  <span className="text-sm font-semibold text-gray-800">
                    Notifications ({notifications.length})
                  </span>
                  <button
                    type="button"
                    onClick={fetchNotifications}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    Refresh
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="px-4 py-3 hover:bg-gray-50 transition flex items-start justify-between gap-2"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800">
                            {notif.title}
                          </p>
                          <p className="text-xs text-gray-600 mt-0.5 break-words">
                            {notif.message}
                          </p>
                          <div className="flex items-center justify-between gap-2 mt-2">
                            <span className="text-[11px] text-gray-400">
                              {new Date(notif.createdAt).toLocaleString('en-GB')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleViewEmployeeDetail(notif.empId)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-medium transition"
                            >
                              View Details
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteNotification(notif.id)}
                          title="Delete notification"
                          className="w-6 h-6 rounded hover:bg-red-100 text-gray-400 hover:text-red-600 flex items-center justify-center shrink-0 transition"
                        >
                          <i className="fas fa-times text-xs"></i>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-100 transition"
            >
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {adminInfo?.fullname?.charAt(0)?.toUpperCase() || 'A'}
              </div>

              <i className="fas fa-chevron-down text-xs text-gray-500"></i>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-3 w-60 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">

                <div className="p-4 border-b">
                  <h3 className="font-semibold text-gray-800">
                    {adminInfo?.fullname || 'Admin User'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {adminInfo?.email || 'admin@mindnerves.com'}
                  </p>
                </div>

                <Link
                  to="/dashboard/account"
                  className="flex items-center px-4 py-3 hover:bg-gray-50"
                >
                  <i className="fas fa-user mr-3 text-gray-500"></i>
                  My Profile
                </Link>

                <Link
                  to="/dashboard/changepass"
                  className="flex items-center px-4 py-3 hover:bg-gray-50"
                >
                  <i className="fas fa-lock mr-3 text-gray-500"></i>
                  Change Password
                </Link>

                <Link
                  to="/inbox"
                  className="flex items-center px-4 py-3 hover:bg-gray-50"
                >
                  <i className="fas fa-envelope mr-3 text-gray-500"></i>
                  Inbox
                </Link>

                <div className="border-t">
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50"
                  >
                    <i className="fas fa-sign-out-alt mr-3"></i>
                    {loading ? 'Logging out...' : 'Logout'} 
                  </button>
                </div>

              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Header;
