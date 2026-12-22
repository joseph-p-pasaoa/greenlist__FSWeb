/*
Image uploads | Greenlist Registry
The saved extension comes from this list, never from the uploaded file name,
so the server cannot be made to serve an upload as a web page or a script.
*/


const path = require('node:path');
const { randomUUID } = require('node:crypto');
const multer = require('multer');

const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp'
};
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_FILES = 12;


const imageUpload = (folder) => multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../public/images', folder),
    filename: (req, file, cb) => {
      cb(null, randomUUID() + EXTENSIONS[file.mimetype]);
    }
  }),
  fileFilter: (req, file, cb) => {
    cb(null, Object.hasOwn(EXTENSIONS, file.mimetype));
  },
  limits: { fileSize: MAX_BYTES, files: MAX_FILES }
});


module.exports = imageUpload;
