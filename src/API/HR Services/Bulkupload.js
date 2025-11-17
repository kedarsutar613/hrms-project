import { BaseService } from "../base.service";

export class BulkService extends BaseService {
    constructor() {
        super();
        const token = localStorage.getItem("token")?.replace(/"/g, "");

        this.headers = {
            Authorization: `Bearer ${token}`,
        };

        this.resourceUrl =
            import.meta.env.VITE_API_BASE_URL ||
            process.env.REACT_APP_API_BASE_URL ||
            "";
    }

         getBulk = async (type = "") => {
        const url = `${this.resourceUrl}/bulk/template${type ? `?type=${type}` : ""}`;
        return await this.callApi(url, "GET", this.headers);
    };


       postBulk = async (type = "", formData, companyId = "") => {
        const url = `${this.resourceUrl}/bulk/upload?type=${type}${companyId ? `&companyId=${companyId}` : ""
            }`;



        return await this.callApi(url, "POST", this.headers, formData);
    };
}
