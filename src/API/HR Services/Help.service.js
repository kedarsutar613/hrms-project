import { BaseService } from '../base.service';

export class HelpService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = { Authorization: `Bearer ${token}` };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  addHelpQuery = async (formData) => {
    return this.callApi(
      `${this.resourceUrl}/help-queries/create`,
      'POST',
      this.headers,
      formData
    );
  };

  getHelpList = async () => {
    return this.callApi(
      `${this.resourceUrl}/help-queries/list`,
      'GET',
      this.headers
    );
  };

  getQueryDetails = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/help-queries/${id}`,
      'GET',
      this.headers
    );
  };

  replyToQuery = async (id, formData) => {
    return this.callApi(
      `${this.resourceUrl}/help-queries/${id}/reply`,
      'POST',
      this.headers,
      formData
    );
  };
}
