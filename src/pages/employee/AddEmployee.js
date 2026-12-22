import React, { useEffect, useState } from 'react';
import { TextInput, DropdownBox, Loading } from '../../components/common';
import { getNextEmpId, setEmployee } from '../../redux/actions/employeeActions';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useDispatch } from 'react-redux';

const DESIGNATION_OPTIONS = [
  'Co-Founder',
  'Founder',
  'CEO',
  'CTO',
  'Project Manager',
  'Team Lead',
  'Software Engineer',
  'Senior Software Engineer',
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Mobile App Developer',
  'UI/UX Designer',
  'Software Tester',
  'QA Engineer',
  'DevOps Engineer',
  'HR & Admin',
  'Marketing & Admin',
  'Business Analyst',
  'Intern',
];

const AddEmployee = () => {
  const [empIdMode, setEmpIdMode] = useState('sequential');
  const [nextAutoEmpId, setNextAutoEmpId] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    gender: '',
    role: '',
    worktype: '',
    mobile: '',
    shift: '',
    status: 'active',
    dateofjoining: new Date().toISOString().split('T')[0], // Default to today's date
    employeeType: 'Permanent', // Default to Permanent
    currentEmpId: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const fetchNextEmpId = async () => {
    try {
      const res = await dispatch(getNextEmpId());
      if (res?.code === 200 && res?.data?.empId) {
        setNextAutoEmpId(res.data.empId);
        if (empIdMode === 'sequential') {
          setFormData((prev) => ({ ...prev, currentEmpId: res.data.empId }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch next employee ID:', error);
    }
  };

  useEffect(() => {
    fetchNextEmpId();
  }, []);


  const notify = (message) => toast(message);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobile") {
      const numericValue = value.replace(/[^0-9]/g, ""); // Remove non-numeric characters
      setFormData({
        ...formData,
        [name]: numericValue,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }

    setErrors({
      ...errors,
      [name]: "", // Clear any previous error for the field
    });
  };


  const validate = () => {
    const newErrors = {};
    if (empIdMode === 'manual') {
      const trimmedId = (formData.currentEmpId || '').trim().toUpperCase();
      if (!trimmedId) {
        newErrors.currentEmpId = 'Employee ID is required';
      } else if (!trimmedId.startsWith('MN')) {
        newErrors.currentEmpId = 'Employee ID must start with MN (e.g. MN00001)';
      }
    }
    if (!formData.firstName) newErrors.firstName = 'First Name is required';
    if (!formData.lastName) newErrors.lastName = 'Last Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.role) newErrors.role = 'Designation is required';
    if (!formData.worktype) newErrors.worktype = 'Work Type is required';
    if (!formData.mobile) newErrors.mobile = 'Mobile Number is required';
    // if (!formData.shift) newErrors.shift = 'Shift is required';
    if (!formData.status) newErrors.status = 'Status is required';
    if (formData.mobile && !/^[0-9]{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Mobile Number is invalid';
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    let res;
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      try {
        setLoading(true);
        const payload = {
          ...formData,
          currentEmpId: empIdMode === 'manual' ? formData.currentEmpId?.trim().toUpperCase() : undefined,
        };
        res = await dispatch(setEmployee(payload));
        if (res.code === 201) {
          e.target.reset();
          notify(`Employee Added Successfully (ID: ${res.data?.empId || ''})`);
          fetchNextEmpId();
        } else {
          notify(res.message);
        }
      } catch (error) {
        console.log('Error submitting form:', error);
        notify(error.message);
      } finally {
        setLoading(false);
        if (res?.code === 201) {
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            gender: '',
            role: '',
            worktype: '',
            mobile: '',
            shift: '',
            status: 'active',
            dateofjoining: new Date().toISOString().split('T')[0],
            employeeType: 'Permanent',
            currentEmpId: empIdMode === 'sequential' ? nextAutoEmpId : '',
          });
          setErrors({});
        }
      }
    }
  };


  return ( 

  <div className="min-h-screen bg-slate-50 p-4">
    <ToastContainer />

{loading && <Loading />}

{/* Header */}
<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4">

  <div className="flex flex-col md:flex-row md:items-center md:justify-between">

    <div>
      <h1 className="text-xl font-bold text-slate-800">
        Add Employee
      </h1>

      <p className="text-sm text-slate-500 mt-0.5">
        Create a new employee profile and assign role details.
      </p>
    </div>

    <div className="hidden md:flex items-center gap-3 mt-3 md:mt-0">

      <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
        <p className="text-xs text-blue-600">
          Employee Management
        </p>

        <h3 className="text-sm font-bold text-blue-700">
          HR Module
        </h3>
      </div>

    </div>

  </div>

</div>

{/* Form */}
<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

  {/* Section Header */}
  <div className="border-b border-slate-200 px-4 py-3">

    <h2 className="text-base font-semibold text-slate-800">
      Employee Information
    </h2>

    <p className="text-sm text-slate-500 mt-0.5">
      Fill in the employee details below.
    </p>

  </div>

  <form
    onSubmit={handleSubmit}
    className="p-4"
  >

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      <TextInput
        label="First Name"
        name="firstName"
        type="text"
        value={formData.firstName}
        onChange={handleChange}
        error={errors.firstName}
        placeholder="Enter first name"
      />

      <TextInput
        label="Last Name"
        name="lastName"
        type="text"
        value={formData.lastName}
        onChange={handleChange}
        error={errors.lastName}
        placeholder="Enter last name"
      />

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-slate-700">
            Employee ID (MNXXXXX)
          </label>
          <div className="flex items-center gap-3 text-xs">
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="empIdMode"
                checked={empIdMode === 'sequential'}
                onChange={() => {
                  setEmpIdMode('sequential');
                  setFormData((prev) => ({ ...prev, currentEmpId: nextAutoEmpId }));
                  setErrors((prev) => ({ ...prev, currentEmpId: '' }));
                }}
              />
              <span>Auto (Sequential)</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="empIdMode"
                checked={empIdMode === 'manual'}
                onChange={() => {
                  setEmpIdMode('manual');
                  setFormData((prev) => ({ ...prev, currentEmpId: '' }));
                }}
              />
              <span>Manual</span>
            </label>
          </div>
        </div>
        <input
          type="text"
          name="currentEmpId"
          value={empIdMode === 'sequential' ? (nextAutoEmpId || 'Auto-generated (MNXXXXX)') : formData.currentEmpId}
          onChange={(e) => {
            const val = e.target.value.toUpperCase();
            setFormData((prev) => ({ ...prev, currentEmpId: val }));
            setErrors((prev) => ({ ...prev, currentEmpId: '' }));
          }}
          readOnly={empIdMode === 'sequential'}
          placeholder={empIdMode === 'manual' ? 'Enter Employee ID (e.g. MN00001)' : 'Auto-generated'}
          className={`w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            empIdMode === 'sequential' ? 'bg-slate-100 text-slate-600 cursor-not-allowed' : 'bg-white'
          }`}
        />
        {errors.currentEmpId && <p className="text-red-500 text-xs mt-1">{errors.currentEmpId}</p>}
      </div>

      <TextInput
        label="Email Address"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        placeholder="Enter email address"
      />

      <TextInput
        label="Phone Number"
        name="mobile"
        type="number"
        value={formData.mobile}
        onChange={handleChange}
        error={errors.mobile}
        placeholder="Enter phone number"
      />

      <DropdownBox
        label="Gender"
        name="gender"
        options={['MALE', 'FEMALE']}
        value={formData.gender}
        onChange={handleChange}
        error={errors.gender}
      />

      <DropdownBox
        label="Designation"
        name="role"
        options={DESIGNATION_OPTIONS}
        value={formData.role}
        onChange={handleChange}
        error={errors.role}
      />

      <DropdownBox
        label="Work Mode"
        name="worktype"
        options={[
          'WFO',
          'WFH',
          'Hybrid',
          'Client Location'
        ]}
        value={formData.worktype}
        onChange={handleChange}
        error={errors.worktype}
      />

      <DropdownBox
        label="Status"
        name="status"
        options={[
          'Active',
          'Inactive'
        ]}
        value={formData.status}
        onChange={handleChange}
        error={errors.status}
      />
      <TextInput
        label="Date of Joining"
        name="dateofjoining"
        type="date"
        value={formData.dateofjoining}
        onChange={handleChange}
        error={errors.dateofjoining}
        placeholder="Select date of joining"
      />
      <DropdownBox
        label="Employee Type"
        name="employeeType"
        options={[
          'Permanent',
          'Temporary',
          'Contract'
        ]}
        value={formData.employeeType}
        onChange={handleChange}
        error={errors.employeeType}
      />

    </div>

    {/* Footer */}
    <div className="border-t border-slate-200 mt-6 pt-4 flex flex-col sm:flex-row gap-3 justify-end">

      <button
        type="button"
        onClick={() => {
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            gender: '',
            role: '',
            worktype: '',
            mobile: '',
            shift: '',
            status: 'active',
            dateofjoining: new Date().toISOString().split('T')[0],
            employeeType: 'Permanent',
            currentEmpId: empIdMode === 'sequential' ? nextAutoEmpId : '',
          });

          setErrors({});
        }}
        className="px-5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-100 transition"
      >
        Reset
      </button>

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition disabled:opacity-60"
      >
        {loading
          ? 'Adding Employee...'
          : 'Add Employee'}
      </button>

    </div>

  </form>

</div>

  </div>

  );
};

export default AddEmployee;
