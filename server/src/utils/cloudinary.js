import { v2 as cloudinary } from 'cloudinary';

let configured = false;

export const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  configured = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET);

  if (configured) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  return configured;
};

export const isCloudinaryConfigured = () => configured;

export const uploadBuffer = (buffer, folder = 'cineverse', resourceType = 'image') =>
  new Promise((resolve, reject) => {
    if (!configured) {
      reject(new Error('Cloudinary is not configured. Add credentials to server/.env.'));
      return;
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => (error ? reject(error) : resolve(result)),
    );
    stream.end(buffer);
  });

export const destroyAsset = (publicId, resourceType = 'image') => {
  if (!configured || !publicId) return Promise.resolve(null);
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};