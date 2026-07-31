import axios from 'axios';
import { BASE_URL } from '../config/baseUrl';
import { showErrorToast } from '../utils/Toast';
// import { store } from '../redux/store';


const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let token = null;

export const setAuthToken = (newToken) => {
    token = newToken;
};

api.interceptors.request.use((config) => {
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
  (response)=>response,
  async (err)=>{
    const originalrequest=err.config
    if(err?.response?.status ===401&&!originalrequest._retry){
       originalrequest._retry=true;
       try{
        const res=await api.post('/users/refreshtoken')
        token=res.data.data.accessToken
        originalrequest.headers.Authorization=`Bearer${token}`
        return api(originalrequest)

       }catch(err){
        
        showErrorToast(err)

       }
    }
  }
)

export default api;
