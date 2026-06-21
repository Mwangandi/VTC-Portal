import { join } from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import frappeConfig from './config/frappe.config';
import { FrappeModule } from './frappe/frappe.module';
import { VtcModule } from './vtc/vtc.module';
import { CoursesModule } from './courses/courses.module';
import { IntakeCyclesModule } from './intake-cycles/intake-cycles.module';
import { VtcApplicationModule } from './vtc-application/vtc-application.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { AnnouncementsModule } from './announcements/announcements.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [frappeConfig],
      envFilePath: '.env',
    }),

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      exclude: ['/api/(.*)'],
    }),

    PrismaModule,
    FrappeModule,
    AuthModule,
    VtcModule,
    CoursesModule,
    IntakeCyclesModule,
    VtcApplicationModule,
    AdminModule,
    UsersModule,
    AnnouncementsModule,
  ],
})
export class AppModule {}
