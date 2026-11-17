// Response data of POST /api/upload.
export interface UploadResultData {
  // R2 object key, passed to the createItem server action.
  key: string;
  fileName: string;
  fileSize: number;
}
