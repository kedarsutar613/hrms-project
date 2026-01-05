import { BaseService } from '../base.service';
import axios from 'axios';

export class SalaryTemplateService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      // "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // Add a new salary template
  addSalaryTemplate = async (templateData) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates`,
      'POST',
      this.headers,
      templateData
    );
  };

  // Get all salary templates
  getSalaryTemplates = async () => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates`,
      'GET',
      this.headers
    );
  };

  getSalaryTemplatesbyid = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates/${id}`,
      'GET',
      this.headers
    );
  };

  getSalaryTemplateById = async (templateId) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates/${templateId}`,
      'GET',
      this.headers
    );
  };

  getTemplatesByDesignation = async (designationId) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates/designation/${designationId}`,
      'GET',
      this.headers
    );
  };

  // Update a salary template by ID
  updateSalaryTemplate = async (id, templateData) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates/${id}`,
      'PUT',
      this.headers,
      templateData
    );
  };

  // Delete a salary template by ID
  deleteSalaryTemplate = async (id) => {
    if (!id) throw new Error('Salary template ID is required');

    const token = localStorage.getItem('token'); // include if your API uses auth

    return axios.delete(`${this.resourceUrl}/salary-templates/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  };
}
