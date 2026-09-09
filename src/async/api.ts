// src/async/api.ts
import ModerationError from "./errors/ModerationError";
import { getToken } from "../utils/auth/session";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type Payload = any;
type Headers = { [key: string]: string };

const getHeaders = async (): Promise<Headers> => {
  const token = await getToken();

  return {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const buildOptions = async (
  payload: Payload,
  method: HttpMethod,
  isFile: boolean
): Promise<RequestInit> => {
  const headers = await getHeaders();

  if (isFile) {
    delete headers["Content-Type"];
  }

  const options: RequestInit = {
    method,
    headers,
  };

  if (method === "POST" || method === "PUT") {
    options.body = isFile ? payload : JSON.stringify(payload);
  }

  return options;
};

const request = async <T>(
  endpoint: string,
  payload: Payload,
  method: HttpMethod,
  isFile: boolean
): Promise<T> => {
  if (method === "GET" && payload && Object.keys(payload).length) {
    const qs = new URLSearchParams(payload).toString();
    endpoint += `?${qs}`;
  }

  const options = await buildOptions(payload, method, isFile);

  try {
    const response: Response = await fetch(endpoint, options);

    if (response.ok) {
      const text = await response.text();

      if (!text) {
        return {} as T;
      }

      try {
        return JSON.parse(text) as T;
      } catch (error) {
        throw error;
      }
    }

    let message = `HTTP ${response.status}`;

    try {
      const errData = await response.json();
      if (typeof (errData as any)?.message === "string") {
        message = (errData as any).message;
      }
    } catch {
      // body no era JSON
    }

    const lower = message.toLowerCase();

    if (
      lower.includes("comentario inapropiado") ||
      lower.includes("contenido inapropiado") ||
      lower.includes("moderación") ||
      lower.includes("moderacion")
    ) {
      throw new ModerationError(message);
    }

    const apiError: any = new Error(message);
    apiError.status = response.status;
    throw apiError;
  } catch (err: any) {
    if (err instanceof ModerationError) {
      throw err;
    }

    const status = typeof err?.status === "number" ? err.status : undefined;
    const safeMessage = err?.message || "Error de red";

    const apiError: any = new Error(safeMessage);
    if (status !== undefined) apiError.status = status;

    console.warn("[API] error", {
		endpoint,
      status: apiError.status,
      message: apiError.message,
    });

    throw apiError;
  }
};

export const post = async <T>(
  endpoint: string,
  payload: Payload,
  isFile = false
): Promise<T> => request<T>(endpoint, payload, "POST", isFile);

export const get = async <T>(
  endpoint: string,
  payload?: Payload,
  isFile = false
): Promise<T> => request<T>(endpoint, payload ?? {}, "GET", isFile);

export const put = async <T>(
  endpoint: string,
  payload: Payload,
  isFile = false
): Promise<T> => request<T>(endpoint, payload, "PUT", isFile);

export const del = async <T>(endpoint: string): Promise<T> =>
  request<T>(endpoint, {}, "DELETE", false);

export const postMultipartWithProgress = async <T>(
  endpoint: string,
  formData: FormData,
  onProgress?: (pct: number) => void
): Promise<T> => {
  const token = await getToken();

  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
	console.log("[API] XHR POST", endpoint);

    xhr.open("POST", endpoint);

    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    xhr.setRequestHeader("ngrok-skip-browser-warning", "true");

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const pct = Math.round((event.loaded / event.total) * 100);
      onProgress?.(pct);
    };

    xhr.onload = () => {
      const status = xhr.status;

      if (status >= 200 && status < 300) {
        try {
          const json = JSON.parse(xhr.responseText);
          resolve(json as T);
        } catch {
          resolve(xhr.responseText as unknown as T);
        }
        return;
      }

      let message = `HTTP ${status}`;

      try {
        const errJson = JSON.parse(xhr.responseText);
        if (typeof errJson?.message === "string") {
          message = errJson.message;
        }
      } catch {
        // body no era JSON
      }

      const lower = message.toLowerCase();

      if (
        lower.includes("comentario inapropiado") ||
        lower.includes("contenido inapropiado") ||
        lower.includes("moderación") ||
        lower.includes("moderacion")
      ) {
        reject(new ModerationError(message));
        return;
      }

      const apiError: any = new Error(message);
      apiError.status = status;
      reject(apiError);
    };

    xhr.onerror = () => {
      reject(new Error("Error de red"));
    };
console.log("[API] XHR sending multipart...");
    xhr.send(formData);
  });
};
