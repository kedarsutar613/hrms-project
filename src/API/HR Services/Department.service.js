import { BaseService } from '../base.service';

export class DepartmentService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`, // ✅ No Content-Type here
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // Get all departments
  getDepartments = async () => {
    return this.callApi(`${this.resourceUrl}/departments`, 'GET', this.headers);
  };

  // Search departments by name
  searchDepartments = async (name) => {
    const query = name ? `?name=${encodeURIComponent(name)}` : '';
    return this.callApi(
      `${this.resourceUrl}/departments/search${query}`,
      'GET',
      this.headers
    );
  };

  // Get department by id
  getDepartmentById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      'GET',
      this.headers
    );
  };

  // Add new department
  addDepartment = async (departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/departments`,
      'POST',
      this.headers,
      departmentData
    );
  };

  // Update department by id
  updateDepartment = async (id, departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      'PUT',
      this.headers,
      departmentData
    );
  };

  // Delete department by id
  deleteDepartment = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      'DELETE',
      this.headers,
      {}
    );
  };
}
