import { Injectable, NotFoundException, Logger } from '@nestjs/common'
import { IsNotEmpty, IsBoolean, IsOptional } from 'class-validator'
import { PrismaService } from '../prisma/prisma.service'
import { FrappeService } from '../frappe/frappe.service'
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy'

export class CreateAnnouncementDto {
  @IsNotEmpty()
  title: string

  @IsNotEmpty()
  body: string

  @IsOptional()
  images?: string

  @IsOptional()
  @IsBoolean()
  published?: boolean

  @IsOptional()
  vtc_center?: string
}

export class UpdateAnnouncementDto {
  @IsOptional()
  @IsNotEmpty()
  title?: string

  @IsOptional()
  @IsNotEmpty()
  body?: string

  @IsOptional()
  images?: string

  @IsOptional()
  @IsBoolean()
  published?: boolean

  @IsOptional()
  vtc_center?: string
}

@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly frappe: FrappeService,
  ) {}

  /** Upload an image file directly to Frappe framework */
  async uploadFileToFrappe(fileBuffer: Buffer, originalName: string, mimeType: string) {
    return this.frappe.uploadFile(fileBuffer, originalName, mimeType);
  }

  /** Public: only published, newest first. Allows targeting a specific center */
  async listPublic(vtcCenter?: string) {
    try {
      this.logger.log(`Attempting to list public announcements from Frappe...`);
      const list = await this.frappe.listDocs<{ name: string }>('VTC Announcements Form Creation', {
        fields: '["name"]',
        order_by: 'creation desc',
        limit: 50,
      });

      if (list && list.length > 0) {
        const fullDocs = await Promise.all(
          list.map(item =>
            this.frappe.getDoc<any>('VTC Announcements Form Creation', item.name)
              .catch(() => null)
          )
        );

        const mapped = fullDocs
          .filter(Boolean)
          .map(doc => {
            const imageUrls = (doc.images || [])
              .map((row: any) => row.image_attachment)
              .filter(Boolean);

            return {
              id: doc.name,
              title: doc.title,
              body: doc.body,
              images: JSON.stringify(imageUrls),
              author: doc.author || doc.owner || 'Staff',
              published: doc.published === 1 || doc.published === true || true,
              vtc_center: doc.vtc_center || 'All',
              created_at: new Date(doc.creation),
              updated_at: new Date(doc.modified),
            };
          });

        const uniqueMapped = [];
        const seen = new Set();
        for (const ann of mapped) {
          const key = `${ann.title.trim().toLowerCase()}_${ann.vtc_center}_${(ann.body || '').slice(0, 50).trim().toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            uniqueMapped.push(ann);
          }
        }

        if (vtcCenter) {
          return uniqueMapped.filter(ann =>
            !ann.vtc_center ||
            ann.vtc_center === 'All' ||
            ann.vtc_center === '' ||
            ann.vtc_center === vtcCenter
          );
        }
        return uniqueMapped;
      }
    } catch (err: any) {
      this.logger.warn(`Failed to list announcements from Frappe: ${err.message}. Falling back to SQLite.`);
    }

    // SQLite Fallback
    const conditions: any[] = []
    if (vtcCenter) {
      conditions.push({
        OR: [
          { vtc_center: null },
          { vtc_center: '' },
          { vtc_center: 'All' },
          { vtc_center: vtcCenter },
        ]
      })
    } else {
      conditions.push({
        OR: [
          { vtc_center: null },
          { vtc_center: '' },
          { vtc_center: 'All' },
        ]
      })
    }

    return this.prisma.db.announcement.findMany({
      where: {
        published: true,
        AND: conditions,
      },
      orderBy: { created_at: 'desc' },
    })
  }

  /** Staff: all announcements matching VTC center bounds, newest first */
  async listAll(user?: AuthenticatedUser) {
    try {
      this.logger.log(`Attempting to list all announcements for staff from Frappe...`);
      const list = await this.frappe.listDocs<{ name: string }>('VTC Announcements Form Creation', {
        fields: '["name"]',
        order_by: 'creation desc',
        limit: 100,
      });

      if (list && list.length > 0) {
        const fullDocs = await Promise.all(
          list.map(item =>
            this.frappe.getDoc<any>('VTC Announcements Form Creation', item.name)
              .catch(() => null)
          )
        );

        const mapped = fullDocs
          .filter(Boolean)
          .map(doc => {
            const imageUrls = (doc.images || [])
              .map((row: any) => row.image_attachment)
              .filter(Boolean);

            return {
              id: doc.name,
              title: doc.title,
              body: doc.body,
              images: JSON.stringify(imageUrls),
              author: doc.author || doc.owner || 'Staff',
              published: doc.published === 1 || doc.published === true || typeof doc.published === 'undefined' ? true : doc.published,
              vtc_center: doc.vtc_center || 'All',
              created_at: new Date(doc.creation),
              updated_at: new Date(doc.modified),
            };
          });

        const uniqueMapped = [];
        const seen = new Set();
        for (const ann of mapped) {
          const key = `${ann.title.trim().toLowerCase()}_${ann.vtc_center}_${(ann.body || '').slice(0, 50).trim().toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            uniqueMapped.push(ann);
          }
        }

        let resultList = uniqueMapped;
        if (user && user.roles.includes('VTC Manager')) {
          const userVtc = user.vtc_center || 'None';
          resultList = resultList.filter(ann => ann.vtc_center === userVtc);
        }
        return resultList;
      }
    } catch (err: any) {
      this.logger.warn(`Failed to list all announcements for staff from Frappe: ${err.message}. Falling back to SQLite.`);
    }

    // SQLite Fallback
    const where: any = {}
    if (user && user.roles.includes('VTC Manager')) {
      where.vtc_center = user.vtc_center || 'None'
    }
    return this.prisma.db.announcement.findMany({
      where,
      orderBy: { created_at: 'desc' },
    })
  }

  async create(dto: CreateAnnouncementDto, author: string, user?: AuthenticatedUser) {
    let targetVtcCenter = dto.vtc_center || 'All'
    if (user && user.roles.includes('VTC Manager')) {
      targetVtcCenter = user.vtc_center || 'All'
    }

    let createdOnFrappe: any = null;
    try {
      this.logger.log(`Attempting to push announcement to Frappe...`);
      const parsedImages = JSON.parse(dto.images || '[]');
      const children = parsedImages.map((imgUrl: string) => ({
        doctype: 'VTC Announcement Images',
        image_attachments: imgUrl, // Supports both attachments/attachment variations safely
        image_attachment: imgUrl,
      }));

      const payload = {
        title: dto.title,
        body: dto.body,
        images: children,
        author,
        published: dto.published !== false ? 1 : 0,
        vtc_center: targetVtcCenter,
      };

      createdOnFrappe = await this.frappe.createDoc('VTC Announcements Form Creation', payload);
      this.logger.log(`Successfully created announcement on Frappe: ${createdOnFrappe.name}`);
    } catch (err: any) {
      this.logger.warn(`Failed to create announcement on Frappe: ${err.message}. Saving locally.`);
    }

    // Dual-write: Always store in local SQLite for fallback consistency too!
    const localDoc = await this.prisma.db.announcement.create({
      data: {
        title: dto.title,
        body: dto.body,
        images: dto.images ?? '[]',
        author,
        published: dto.published ?? true,
        vtc_center: targetVtcCenter,
      },
    });

    if (createdOnFrappe) {
      return {
        id: createdOnFrappe.name,
        title: createdOnFrappe.title,
        body: createdOnFrappe.body,
        images: dto.images ?? '[]',
        author: createdOnFrappe.author || author,
        published: true,
        vtc_center: createdOnFrappe.vtc_center || targetVtcCenter,
        created_at: new Date(createdOnFrappe.creation),
        updated_at: new Date(createdOnFrappe.modified),
      };
    }

    return localDoc;
  }

  async update(id: string | number, dto: UpdateAnnouncementDto) {
    const isStringId = typeof id === 'string' || isNaN(Number(id));
    if (isStringId) {
      try {
        this.logger.log(`Attempting to update Frappe document ${id}...`);
        const payload: any = {};
        if (dto.title) payload.title = dto.title;
        if (dto.body) payload.body = dto.body;
        if (dto.published !== undefined) payload.published = dto.published ? 1 : 0;
        if (dto.vtc_center) payload.vtc_center = dto.vtc_center;
        
        if (dto.images) {
          const parsedImages = JSON.parse(dto.images);
          payload.images = parsedImages.map((imgUrl: string) => ({
            doctype: 'VTC Announcement Images',
            image_attachments: imgUrl,
            image_attachment: imgUrl,
          }));
        }

        const updatedDoc = await this.frappe.put<any>(
          `/api/resource/VTC Announcements Form Creation/${encodeURIComponent(id)}`,
          payload,
        );

        if (updatedDoc && updatedDoc.data) {
          const doc = updatedDoc.data;
          const imageUrls = (doc.images || [])
            .map((row: any) => row.image_attachment)
            .filter(Boolean);

          return {
            id: doc.name,
            title: doc.title,
            body: doc.body,
            images: JSON.stringify(imageUrls),
            author: doc.author || 'Staff',
            published: doc.published === 1 || doc.published === true || true,
            vtc_center: doc.vtc_center || 'All',
            created_at: new Date(doc.creation),
            updated_at: new Date(doc.modified),
          };
        }
      } catch (err: any) {
        this.logger.warn(`Failed to update Frappe document ${id}: ${err.message}. Trying local db if numeric.`);
      }
    }

    // Try updating local db
    const numericId = Number(id);
    if (!isNaN(numericId)) {
      const localItem = await this.prisma.db.announcement.findUnique({ where: { id: numericId } });
      if (localItem) {
        return this.prisma.db.announcement.update({
          where: { id: numericId },
          data: { ...dto, updated_at: new Date() },
        });
      }
    }

    throw new NotFoundException(`Announcement ${id} not found`);
  }

  async remove(id: string | number) {
    const isStringId = typeof id === 'string' || isNaN(Number(id));
    if (isStringId) {
      try {
        this.logger.log(`Attempting to delete Frappe document ${id}...`);
        await this.frappe.deleteDoc('VTC Announcements Form Creation', String(id));
        this.logger.log(`Successfully deleted Frappe document ${id}`);
        
        // Also clean up local db if it exists
        const localItem = await this.prisma.db.announcement.findFirst({
          where: { title: { contains: String(id) } } // Or skip clean if not needed
        }).catch(() => null);
        if (localItem) {
          await this.prisma.db.announcement.delete({ where: { id: localItem.id } }).catch(() => null);
        }
        return { success: true, id };
      } catch (err: any) {
        this.logger.warn(`Failed to delete Frappe document ${id}: ${err.message}. Trying local standard deletion.`);
      }
    }

    const numericId = Number(id);
    if (!isNaN(numericId)) {
      const item = await this.prisma.db.announcement.findUnique({ where: { id: numericId } });
      if (item) {
        await this.prisma.db.announcement.delete({ where: { id: numericId } });
        return { success: true, id: numericId };
      }
    }

    throw new NotFoundException(`Announcement ${id} not found`);
  }
}
