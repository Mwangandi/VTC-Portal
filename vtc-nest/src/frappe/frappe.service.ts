import {
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import * as FormData from 'form-data';
import {
  FrappeListResponse,
  FrappeDocResponse,
  FrappeUploadResponse,
} from './frappe.types';

@Injectable()
export class FrappeService implements OnModuleInit {
  private readonly logger = new Logger(FrappeService.name);
  /** Default HTTP client – uses API key/secret for server-level access */
  private http: AxiosInstance;
  private baseUrl: string;

  private serverSid: string | null = null;
  private serverSidExpiry: number = 0;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    this.baseUrl = this.config.get<string>('frappe.baseUrl');
    const apiKey    = this.config.get<string>('frappe.apiKey');
    const apiSecret = this.config.get<string>('frappe.apiSecret');

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };

    if (apiKey && apiSecret) {
      headers['Authorization'] = `token ${apiKey}:${apiSecret}`;
    }

    this.http = axios.create({ baseURL: this.baseUrl, headers, timeout: 15_000 });

    // Request interceptor to dynamically apply server-level session auth if username & password are provided
    this.http.interceptors.request.use(
      async (config) => {
        const sid = await this.getServerSid();
        if (sid) {
          config.headers['Cookie'] = `sid=${sid}`;
          if (config.headers['Authorization']) {
            delete config.headers['Authorization'];
          }
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor to handle session expiration (401) and clear cached sid
    this.http.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (
          error.response &&
          error.response.status === 401 &&
          !originalRequest._retry
        ) {
          originalRequest._retry = true;
          this.logger.warn('[FrappeService] 401 Unauthorized detected. Clearing cached session cookie and retrying...');
          this.serverSid = null;
          this.serverSidExpiry = 0;

          const sid = await this.getServerSid();
          if (sid) {
            originalRequest.headers['Cookie'] = `sid=${sid}`;
            if (originalRequest.headers['Authorization']) {
              delete originalRequest.headers['Authorization'];
            }
            return axios(originalRequest);
          }
        }
        return Promise.reject(error);
      },
    );

    this.logger.log(`Frappe base URL: ${this.baseUrl}`);
  }

  private async getServerSid(): Promise<string | null> {
    const username = this.config.get<string>('frappe.username');
    const password = this.config.get<string>('frappe.password');
    if (!username || !password) {
      return null;
    }

    // Return cached SID if not expired (30-minute cache)
    if (this.serverSid && Date.now() < this.serverSidExpiry) {
      return this.serverSid;
    }

    try {
      this.logger.log(`[AUTH] Attempting automatic server-to-server login to Frappe for ${username}...`);
      const sid = await this.loginWithCredentials(username, password);
      this.serverSid = sid;
      // Expire in 30 minutes
      this.serverSidExpiry = Date.now() + 30 * 60 * 1000;
      return sid;
    } catch (err: any) {
      this.logger.error(`[AUTH] Automatic server-to-server login failed: ${err.message}`);
      return null;
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Session-based auth (staff portal)
  // Creates a scoped HTTP client that uses a Frappe sid cookie
  // instead of the server-level API key, so staff requests run
  // under the logged-in user's own Frappe permissions.
  // ─────────────────────────────────────────────────────────────

  /**
   * Login to Frappe with username/password (form-urlencoded).
   * Returns the `sid` cookie value on success, or throws.
   */
  async loginWithCredentials(username: string, password: string): Promise<string> {
    const body = `usr=${encodeURIComponent(username)}&pwd=${encodeURIComponent(password)}`;
    let res: any;
    try {
      res = await axios.post(`${this.baseUrl}/api/method/login`, body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        // Don't follow redirects – we need the Set-Cookie header
        maxRedirects: 0,
        validateStatus: (s) => s < 400,
      });
    } catch (err: any) {
      // axios throws on network errors; also treat non-2xx as invalid
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
      }
      this.handleAxiosError(err, 'login');
    }

    // Extract sid from Set-Cookie
    const setCookies: string[] =
      (res.headers as any)['set-cookie'] ?? [];

    for (const cookie of setCookies) {
      const match = cookie.match(/sid=([^;]+)/);
      if (match && match[1] !== 'Guest') {
        this.logger.log(`[AUTH] Frappe session established for ${username}`);
        return match[1];
      }
    }

    throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
  }

  /**
   * Build a short-lived axios instance that authenticates via a
   * Frappe sid cookie (used for staff/admin API calls).
   */
  private sessionHttp(sid: string): AxiosInstance {
    return axios.create({
      baseURL: this.baseUrl,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Cookie: `sid=${sid}`,
      },
      timeout: 15_000,
    });
  }

  // ─────────────────────────────────────────────────────────────
  // Generic resource methods
  // Pass `sid` for staff session; omit for server-level API key.
  // ─────────────────────────────────────────────────────────────

  /** Generic PUT */
  async put<T>(url: string, data: object = {}, sid?: string): Promise<T> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    try {
      const res = await http.put<T>(url, data);
      return res.data;
    } catch (err) {
      this.handleAxiosError(err, `PUT ${url}`);
    }
  }

  /** Generic POST */
  async post<T>(url: string, data: object = {}, sid?: string): Promise<T> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    try {
      const res = await http.post<T>(url, data);
      return res.data;
    } catch (err) {
      this.handleAxiosError(err, `POST ${url}`);
    }
  }

  /** GET /api/resource/:doctype */
  async listDocs<T>(
    doctype: string,
    params: Record<string, any> = {},
    sid?: string,
  ): Promise<T[]> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    const url = `/api/resource/${encodeURIComponent(doctype)}`;
    try {
      const res = await http.get<FrappeListResponse<T>>(url, { params });
      return res.data.data;
    } catch (err) {
      this.handleAxiosError(err, `GET ${doctype}`);
    }
  }

  /** GET /api/resource/:doctype/:name */
  async getDoc<T>(doctype: string, name: string, sid?: string): Promise<T> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    const url = `/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(name)}`;
    try {
      const res = await http.get<FrappeDocResponse<T>>(url);
      return res.data.data;
    } catch (err) {
      this.handleAxiosError(err, `GET ${doctype}/${name}`);
    }
  }

  /** POST /api/resource/:doctype */
  async createDoc<T>(doctype: string, data: object, sid?: string): Promise<T> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    const url = `/api/resource/${encodeURIComponent(doctype)}`;
    try {
      const res = await http.post<FrappeDocResponse<T>>(url, { ...data, doctype });
      return res.data.data;
    } catch (err) {
      this.handleAxiosError(err, `POST ${doctype}`);
    }
  }

  /** DELETE /api/resource/:doctype/:name */
  async deleteDoc(doctype: string, name: string, sid?: string): Promise<any> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    const url = `/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(name)}`;
    try {
      const res = await http.delete(url);
      return res.data;
    } catch (err) {
      this.handleAxiosError(err, `DELETE ${doctype}/${name}`);
    }
  }

  /** POST /api/method/upload_file – multipart (student portal only, uses API key) */
  async uploadFile(
    fileBuffer: Buffer,
    originalName: string,
    mimeType: string,
  ): Promise<FrappeUploadResponse> {
    const form = new FormData();
    form.append('file', fileBuffer, { filename: originalName, contentType: mimeType });
    form.append('is_private', '0');

    const cfg: AxiosRequestConfig = {
      headers: {
        ...form.getHeaders(),
        ...(this.http.defaults.headers as any),
      },
    };
    delete cfg.headers['Content-Type'];

    try {
      const res = await this.http.post<FrappeUploadResponse>(
        '/api/method/upload_file',
        form,
        cfg,
      );
      return res.data;
    } catch (err) {
      this.handleAxiosError(err, 'upload_file');
    }
  }

  /** GET raw file from Frappe (public or private folder) */
  async getFile(fileUrl: string, sid?: string): Promise<{ data: Buffer; contentType: string }> {
    const http = sid ? this.sessionHttp(sid) : this.http;
    try {
      const res = await http.get(fileUrl, {
        responseType: 'arraybuffer',
      });
      return {
        data: Buffer.from(res.data),
        contentType: typeof res.headers['content-type'] === 'string' ? res.headers['content-type'] : 'application/octet-stream',
      };
    } catch (err: any) {
      this.logger.error(`[getFile] Failed to fetch file ${fileUrl}: ${err.message}`);
      throw new HttpException('File not found or inaccessible', HttpStatus.NOT_FOUND);
    }
  }

  // ── Error handling ───────────────────────────────────────────
  private handleAxiosError(err: any, context: string): never {
    if (err.response) {
      const status: number = err.response.status;
      const frappe = err.response.data;
      this.logger.warn(`[${context}] Frappe response detail: ${JSON.stringify(frappe)}`);
      const message =
        frappe?.exception ||
        frappe?.exc_type ||
        frappe?._server_messages ||
        err.message;
      if (status >= 500) {
        this.logger.error(`[${context}] Frappe responded ${status}: ${message}`);
      } else {
        this.logger.warn(`[${context}] Frappe responded ${status}: ${message}`);
      }
      throw new HttpException(
        { message, frappe_status: status },
        status >= 400 && status < 600 ? status : HttpStatus.BAD_GATEWAY,
      );
    }
    this.logger.error(`[${context}] Network error: ${err.message}`);
    throw new HttpException(
      { message: `Frappe server unreachable: ${err.message}` },
      HttpStatus.BAD_GATEWAY,
    );
  }
}

