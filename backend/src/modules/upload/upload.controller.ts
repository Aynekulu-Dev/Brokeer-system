import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../../common/guards';
import { ALLOWED_RECEIPT_MIME_TYPES, MAX_RECEIPT_FILE_SIZE_BYTES } from '../../libs/constants';

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private config: ConfigService) {}

  @Post('receipt')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || './uploads',
        filename: (_req, file, cb) => {
          cb(null, `${uuidv4()}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_RECEIPT_MIME_TYPES.includes(file.mimetype)) {
          return cb(new BadRequestException('Only image or PDF receipts are accepted.'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: MAX_RECEIPT_FILE_SIZE_BYTES },
    }),
  )
  uploadReceipt(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded.');
    const base = this.config.get<string>('publicBaseUrl');
    return { url: `${base}/files/${file.filename}` };
  }
}
