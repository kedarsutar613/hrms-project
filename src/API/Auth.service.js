import { BaseService } from './base.service';

export class AuthService extends BaseService {

  constructor() {
    super();
  }

  // ---------------- LOGIN ----------------

  login = async (email, password) => {
    return this.callApi(
      `${this.resourceUrl}/admins/login`,
      'POST',
      { 'Content-Type': 'application/json' },
      { email, password: String(password) }  // Ensure password is string
    );
  };

  logout = async () => {
    return this.callApi(
      `${this.resourceUrl}/admins/logout`,
      'POST',
      { 'Content-Type': 'application/json' },
      {}
    );
  };

  // ---------------- OTP FLOW ----------------

  // 1️⃣ Send OTP
  sendOTP = async (email) => {
    return this.callApi(
      `${this.resourceUrl}/admins/forgot-password`,
      'POST',
      { 'Content-Type': 'application/json' },
      { email }
    );
  };

  // 2️⃣ Verify OTP
  verifyOTP = async (email, otp) => {
    return this.callApi(
      `${this.resourceUrl}/admins/verify-otp`,
      'POST',
      { 'Content-Type': 'application/json' },
      { email, otp }
    );
  };

  // 3️⃣ Reset Password
  resetPassword = async (email, newPassword) => {
    return this.callApi(
      `${this.resourceUrl}/admins/reset-password`,
      'POST',
      { 'Content-Type': 'application/json' },
      { email, newPassword }
    );
  };

}
