const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { v2: cloudinary } = require('cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return true;
}

function saveBufferLocally(buffer, mimetype = 'image/jpeg', baseUrl = '') {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const ext = MIME_TO_EXT[mimetype] || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(fullPath, buffer);

  const origin = baseUrl || `http://localhost:${process.env.PORT || 5000}`;
  return {
    url: `${origin}/uploads/${filename}`,
    publicId: `local:${filename}`,
  };
}

function uploadBufferToCloudinary(
  buffer,
  folder = 'socially-posts',
  { mimetype = 'image/jpeg', baseUrl = '' } = {}
) {
  return new Promise((resolve, reject) => {
    if (!configureCloudinary()) {
      // Development-only local file fallback (never stores binary data in MongoDB).
      // In production, Cloudinary credentials are required.
      if (process.env.NODE_ENV !== 'production') {
        try {
          return resolve(saveBufferLocally(buffer, mimetype, baseUrl));
        } catch (localErr) {
          const err = new Error('Failed to save uploaded image locally.');
          err.statusCode = 500;
          return reject(err);
        }
      }

      const err = new Error(
        'Image upload service is not configured. Please add Cloudinary credentials to backend/.env.'
      );
      err.statusCode = 503;
      return reject(err);
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          const uploadErr = new Error('Failed to upload image to Cloudinary.');
          uploadErr.statusCode = 502;
          return reject(uploadErr);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

async function deleteFromCloudinary(publicId) {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const filename = path.basename(publicId.slice(6));
    const fullPath = path.join(UPLOADS_DIR, filename);
    try {
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (err) {
      console.warn(`Local upload cleanup warning for ${filename}:`, err.message);
    }
    return;
  }

  if (!configureCloudinary()) {
    return;
  }
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.warn(`Cloudinary cleanup warning for ${publicId}:`, err.message);
  }
}

module.exports = {
  UPLOADS_DIR,
  cloudinary,
  isCloudinaryConfigured,
  configureCloudinary,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
};
