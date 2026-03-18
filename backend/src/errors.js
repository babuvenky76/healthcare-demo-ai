export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (msg, details) => new HttpError(400, msg || "Bad Request", details);
export const serverError = (msg) => new HttpError(500, msg || "Internal Server Error");
export const notFound = (msg) => new HttpError(404, msg || "Not Found");
