import { BaseService } from "./base.service";

export class AuthService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL || // Vite
      process.env.REACT_APP_API_BASE_URL || // CRA
      "";
  }

  login = async (email, password) => {
    return this.callApi(
      `${this.resourceUrl}/admins/login`,
      "POST",
      { "Content-Type": "application/json" },
      { email, password }
    );
  };
}
