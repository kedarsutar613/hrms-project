import { BaseService } from '../base.service';

export class NotificationsService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  getNotifications = async () => {
    return this.callApi(
      `${this.resourceUrl}/notifications`,
      'GET',
      this.headers
    );
  };
}
