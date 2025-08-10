import axios from 'axios';
import { ENDPOINT } from './auth'; // reuse base ENDPOINT

// Helper ensures auth header is already set by AuthContext

export const fetchProducts = () => {
  return axios.get(`${ENDPOINT}?action=getProducts`);
};

export const addProduct = (data) => {
  return axios.post(`${ENDPOINT}?action=addProduct`, data);
};

export const updateProduct = (data) => {
  return axios.post(`${ENDPOINT}?action=updateProduct`, data);
};

export const updateProductStatus = (data) => {
  return axios.post(`${ENDPOINT}?action=updateProductStatus`, data);
};

export const deleteProduct = (product_id) => {
  return axios.post(`${ENDPOINT}?action=updateProductStatus`, {
    product_id,
    new_status: 'deleted',
    quantity: 0,
  });
};
