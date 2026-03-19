import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import { config } from '../config/config';
import { Request } from 'express';

// Create uploads directory if it doesn't exist
if (!fs.existsSync(config.UPLOAD_PATH)) {
  fs.mkdirSync(config.UPLOAD_PATH, { recursive: true });
}

// Create receipts subdirectory
const receiptsDir = path.join(config.UPLOAD_PATH, 'receipts');
if (!fs.existsSync(receiptsDir)) {
  fs.mkdirSync(receiptsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, receiptsDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    const uniqueName = `${randomUUID()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// File filter
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
  
  if (config.ALLOWED_FILE_TYPES.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type .${ext} is not allowed. Allowed types: ${config.ALLOWED_FILE_TYPES.join(', ')}`));
  }
};

// Create multer instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE,
  },
  fileFilter: fileFilter,
});

export const uploadSingle = (fieldName: string) => upload.single(fieldName);
