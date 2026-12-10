import React, { useState } from 'react';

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

const formatDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

function EditEmployeePopup({ employee, onSave, onClose }) {
  const [formData, setFormData] = useState({
    ...employee,
    dateofjoining: formatDateInput(employee?.dateOfJoining || employee?.dateofjoining),
    employeeType: employee?.employeeType || 'Permanent',
    status: employee?.status === true || employee?.status === 'true' || employee?.status === 'Active',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'status') {
      setFormData({
        ...formData,
        status: value === 'true',
      });
      return;
    }
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const roleOptions = formData.role && !DESIGNATION_OPTIONS.includes(formData.role)
    ? [formData.role, ...DESIGNATION_OPTIONS]
    : DESIGNATION_OPTIONS;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-4 w-full max-w-3xl mx-2">
        <h2 className="text-lg font-bold mb-3">Edit Employee</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3">
            <div className="mb-4">
              <label className="block text-gray-700">Full Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700">Employee ID</label>
              <input
                type="text"
                name="empId"
                value={formData.empId}
                onChange={handleChange}
                // not editable 
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100 cursor-not-allowed"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700">Current Employee ID</label>
              <input
                type="text"
                name="currentEmpId"
                value={formData.currentEmpId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-sm text-gray-700 mb-1">Designation</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                {roleOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-sm text-gray-700 mb-1">Work Type</label>
              <select
                name="worktype"
                value={formData.worktype}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="WFO">WFO</option>
                <option value="WFH">WFH</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Client Location">Client Location</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-sm text-gray-700 mb-1">Employee Type</label>
              <select
                name="employeeType"
                value={formData.employeeType || 'Permanent'}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="Permanent">Permanent</option>
                <option value="Temporary">Temporary</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-sm text-gray-700 mb-1">Date of Joining</label>
              <input
                type="date"
                name="dateofjoining"
                value={formData.dateofjoining || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm text-gray-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="mobile"
                value={formData.mobile || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              />
            </div>
            {/* status */}
            <div className="mb-3">
              <label className="block text-sm text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={String(formData.status)}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 text-white px-4 py-2 rounded mr-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditEmployeePopup;
