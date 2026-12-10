const fs = require('fs');
const os = require('os');
const path = require('path');

/**
 * Returns the root uploads directory.
 * Uses OS temp storage on Vercel because the deployment bundle is read-only.
 */
const getUploadsRoot = () => {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'careercopilot-uploads');
  }
  return path.join(__dirname, '..', 'uploads');
};

const getResumeUploadDir = () => {
  return path.join(getUploadsRoot(), 'resumes');
};

const ensureResumeUploadDir = () => {
  const dir = getResumeUploadDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
};

module.exports = {
  getUploadsRoot,
  getResumeUploadDir,
  ensureResumeUploadDir
};
