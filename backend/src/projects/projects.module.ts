import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectController } from './projects.controller';
import { Projectservice } from './projects.service';
import { Projects, ProjectSchema } from './schema/projects.schema';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Projects.name, schema: ProjectSchema }
    ]),
    forwardRef(() => AuthModule)
  ],
  controllers: [ProjectController],
  providers: [Projectservice],
  exports: [Projectservice]
})
export class ProjectModule { }