import { BaseService } from '../base.service';
import axios from 'axios';

export class ExpensesService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }
  addexpenses = async (formData) => {
    // DO NOT set 'Content-Type'. Axios and the browser will handle it.
    return axios.post(`${this.resourceUrl}/company-expenses`, formData, {
      // If you need to send auth tokens, add them here
      // headers: { Authorization: Bearer ${this.getToken()} }
    });
  };

  getexpenses = async () => {
    return this.callApi(
      `${this.resourceUrl}/company-expenses`,
      'GET',
      this.headers
    );
  };

  updateexpenses = async (id, formData) => {
    return axios.put(`${this.resourceUrl}/company-expenses/${id}`, formData, {
      headers: {
        ...(localStorage.getItem('token')
          ? { Authorization: `Bearer ${localStorage.getItem('token')}` }
          : {}),
      },
    });
  };

  // Delete a plan by id
  deleteexpenses = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/company-expenses/${id}`,
      'DELETE',
      { 'Content-Type': 'application/json' },
      {}
    );
  };
}
