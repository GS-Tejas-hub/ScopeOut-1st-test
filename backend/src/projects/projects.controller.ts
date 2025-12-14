import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  ValidationPipe
} from '@nestjs/common';
import { Projectservice } from "./projects.service";
import { CreateProjectDto, UpdateProjectDto } from "./dto";
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: Projectservice) { }

  @UseGuards(JwtAuthGuard)
  @Post()
  createProject(
    @Body(ValidationPipe) createProjectDto: CreateProjectDto,
    @Req() req: any,
  ) {
    const userId = req.user.id; // Get user ID from JWT payload
    return this.projectService.createProject(createProjectDto, userId);
  }

  // Get all projects for authenticated user
  @UseGuards(JwtAuthGuard)
  @Get()
  getAllProjects(@Req() req: any) {
    console.log(req.user);
    const userId = req.user.id; // Get user ID from JWT payload
    return this.projectService.getAllProjects(userId);
  }

  // Auto-save canvas data (requires authentication) - MUST be before :id routes
  @UseGuards(JwtAuthGuard)
  @Put(':id/autosave')
  autoSaveCanvas(
    @Param('id') id: string,
    @Body(ValidationPipe) canvasData: { nodes: any[]; edges: any[]; thumbnail?: string; comments?: any[] },
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.projectService.autoSaveCanvas(id, canvasData, userId);
  }

  // Get a specific project by ID (requires authentication)
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getProjectById(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.id;
    return this.projectService.getProjectById(id, userId);
  }

  // Update a project (requires authentication)
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updateProject(
    @Param('id') id: string,
    @Body(ValidationPipe) updateProjectDto: UpdateProjectDto,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.projectService.updateProject(id, updateProjectDto, userId);
  }

  // Delete a project (requires authentication)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deleteProject(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.projectService.deleteProject(id, userId);
  }
}