import { GET_ALL_EMPLOYEES } from "../actiontypes";
import { setLoading } from "./helpActions";
import { GET, POST, PUT, DELETE, api } from '../../components/healper/apiConstant';
import axiosInstance, { makeApiRequest } from "../../services/axios";

export const getAllEmployees = () => async (dispatch) => {
  try {
    const response = await makeApiRequest({ method: GET, url: api.getAllEmployee });
    console.log(response.data.data);
    dispatch({
      type: GET_ALL_EMPLOYEES,
      payload: response.data.data,
    });
  } catch (error) {
    console.log(error);
  }
};

export const setEmployee = (data) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: POST, url: api.setEmployee, data });
    console.log(response);
    await dispatch(getAllEmployees());
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
};

export const deleteEmployee = (empId) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: DELETE, url: `${api.deleteEmployee}?empId=${empId}` });
    console.log(response.data);
    await dispatch(getAllEmployees());
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
};


export const closeEmployeeAccount = (empId) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: GET, url: `${api.closeEmployyeeAccount}?empId=${empId}` });
    console.log(response.data);
    await dispatch(getAllEmployees());
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
};

export const updateEmployee = (data) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: PUT, url: api.updateEmployee, data });
    await dispatch(getAllEmployees());
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
};
export const updateEmployeeInfo = (data) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: PUT, url: api.updateEmp, data });
    await dispatch(getAllEmployees());
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
};

export const getAllEmployeeinfo = () => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: GET, url: api.getAllEmployeeinfo });
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
}

export const searchDataOnFilter = (data) => async (dispatch) => {
  try {
    // dispatch(setLoading(true));
    const response = await makeApiRequest({ method: GET, url: api.getEmpOnSearch, params: data });
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
}

export const updateEmpStatus = (data) => async (dispatch) => {
  console.log(data);
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: POST, url: api.updateEmpinfostatus, data });
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
}

export const getNextEmpId = () => async () => {
  try {
    const response = await makeApiRequest({ method: GET, url: api.getNextEmpId });
    return response.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export const toggleEmployeeEditLock = (data) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    const response = await makeApiRequest({ method: POST, url: api.toggleEditLock, data });
    dispatch(setLoading(false));
    return response.data;
  } catch (error) {
    console.log(error);
    dispatch(setLoading(false));
    throw error;
  }
}

export const getEmployeeDocuments = (empId) => async () => {
  try {
    const response = await makeApiRequest({ method: GET, url: `${api.getEmployeeDocuments}/${encodeURIComponent(empId)}` });
    return response.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export const getEmployeeDocumentFileBlob = async (empId, filename) => {
  const response = await axiosInstance.get(
    `${api.getEmployeeDocuments}/file/${encodeURIComponent(empId)}/${encodeURIComponent(filename)}`,
    { responseType: 'blob' }
  );
  return response.data;
};

export const getAdminNotifications = () => async () => {
  try {
    const response = await makeApiRequest({ method: GET, url: api.getAdminNotifications });
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const deleteAdminNotification = (id) => async () => {
  try {
    const response = await makeApiRequest({ method: DELETE, url: `${api.deleteAdminNotification}/${id}` });
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};
