// src/API/AuthService.js
import { BaseService } from "./base.service";

export class AuthService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Login admin
  login = async (email, password) => {
    return this.callApi(
      `${this.resourceUrl}/admins/login`,
      "POST",
      { "Content-Type": "application/json" },
      { email, password }
    );
  };

  // Logout admin
  logout = async () => {
    return this.callApi(
      `${this.resourceUrl}/admins/logout`,
      "POST",
      { "Content-Type": "application/json" },
      {} // no body needed
    );
  };
}
