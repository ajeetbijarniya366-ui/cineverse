import { asyncHandler, failure, success } from '../utils/response.js';
import { createR2Upload, isR2Configured, MAX_DIRECT_UPLOAD_MB } from '../utils/r2.js';

export const uploadConfig = asyncHandler(async (_req, res) => success(res, 200, 'Upload config loaded.', {
  directUpload: isR2Configured(),
  maxDirectUploadMb: MAX_DIRECT_UPLOAD_MB,
}));

export const presignVideo = asyncHandler(async (req, res) => {
  const { fileName, contentType, size } = req.body || {};
  if (!fileName || !size) return failure(res, 400, 'fileName and size are required.');

  const result = await createR2Upload({ fileName, contentType, size });
  return success(res, 200, 'Upload URL issued.', result);
});
