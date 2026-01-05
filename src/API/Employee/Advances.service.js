import { BaseService } from '../base.service';

export class AdvancesService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    // ✅ Authorization header only (Content-Type handled in callApi)
    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    // ✅ Base URL (supports both Vite & CRA)
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // ✅ Get all advances
  getAdvances = async () => {
    return this.callApi(
      `${this.resourceUrl}/advances/my-requests`,
      'GET',
      this.headers
    );
  };

  getAdvancesteam = async () => {
    return this.callApi(
      `${this.resourceUrl}/advances/team-requests`,
      'GET',
      this.headers
    );
  };

  addAdvance = async (requestData) => {
    return this.callApi(
      `${this.resourceUrl}/advances`,
      'POST',
      this.headers,
      requestData
    );
  };

  // ✅ Update specific advance record by ID
  updateAdvanceStatus = async (id, updateData) => {
    return this.callApi(
      `${this.resourceUrl}/advances/${id}/status`,
      'PATCH',
      this.headers,
      updateData
    );
  };

  // ✅ Get a single advance record by ID
  getAdvanceById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/advances/${id}`,
      'GET',
      this.headers
    );
  };

  // ✅ Delete an advance record
  deleteAdvance = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/advances/${id}`,
      'DELETE',
      this.headers
    );
  };
}
