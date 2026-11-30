import { makeApiRequest } from "../../services/axios";
import { LEAVE_REFRESH, SET_LEAVES } from "../actiontypes";
import { setLoading } from "./helpActions";
import { GET, POST, api } from '../../components/healper/apiConstant';



export const getallEmpLeaves = () => async (dispatch) => {
    dispatch(setLoading(true));
    try {
        const response = await makeApiRequest({ method: GET, url: api.getAllLeaves });
        if (response.status < 200 || response.status >= 300 || response.data?.status !== 'success') {
            throw new Error(response.data?.message || `Unable to load leave requests (HTTP ${response.status})`);
        }

        const leaves = response.data?.data;
        if (!Array.isArray(leaves)) {
            throw new Error('Invalid leave requests response');
        }

        dispatch({type:SET_LEAVES,payload:leaves});
        return leaves;
    } catch (error) {
        console.error('Unable to load leave requests:', error);
        throw error;
    } finally {
        dispatch(setLoading(false));
    }
}



export const setStatusofLeave = (data) => async (dispatch) => {
    try {
        console.log(data,"data")
        dispatch(setLoading(true));
        const response = await makeApiRequest({ method: POST, url: api.leaveStatus,data:data });

        dispatch({type:LEAVE_REFRESH,payload:true});
        dispatch(setLoading(false));
        return response.data;
    } catch (error) {
        console.log(error);
        dispatch(setLoading(false));
        throw error;
    }
}
