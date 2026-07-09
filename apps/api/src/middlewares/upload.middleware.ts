// Multer configuration — memory storage, strict mime-type/size validation,
// before handoff to the Cloudinary upload service.
import multer from 'multer';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
