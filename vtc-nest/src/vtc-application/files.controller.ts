import { Controller, Get, Req, Res, HttpStatus, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';
import { FrappeService } from '../frappe/frappe.service';

@Controller()
export class FilesController {
  constructor(private readonly frappe: FrappeService) {}

  @Get(['files/*path', 'private/files/*path'])
  async getFile(@Req() req: Request, @Res() res: Response) {
    try {
      const fileUrl = req.path.replace(/^\/api/, '');
      const { data, contentType } = await this.frappe.getFile(fileUrl);
      res.setHeader('Content-Type', contentType);
      res.send(data);
    } catch (err) {
      throw new HttpException('File not found', HttpStatus.NOT_FOUND);
    }
  }
}
