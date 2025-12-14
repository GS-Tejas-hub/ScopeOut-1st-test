import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Projects } from './schema/projects.schema';
import { UpdateProjectDto, CreateProjectDto } from "./dto";

@Injectable()
export class Projectservice {
  constructor(
    @InjectModel(Projects.name) private projectModel: Model<Projects>,
  ) { }

  // Create a new project
  async createProject(createProjectDto: CreateProjectDto, userId: string): Promise<Projects> {
    console.log(createProjectDto)
    const newProject = new this.projectModel({
      ...createProjectDto,
      user: userId
    });
    return await newProject.save();
  }

  // Get all Projects for a specific user
  async getAllProjects(userId: string): Promise<Projects[]> {
    return await this.projectModel.find({
      user: userId,
      isDeletedProject: { $ne: true }
    }).sort({ created_at: -1 });
  }

  // Get project by ID (with user validation)
  async getProjectById(id: string, userId: string): Promise<Projects> {
    const project = await this.projectModel.findOne({
      _id: id,
      user: userId
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  // Update a project (with user validation)
  async updateProject(id: string, updateProjectDto: UpdateProjectDto, userId: string): Promise<Projects> {
    const project = await this.projectModel.findOne({
      _id: id,
      user: userId
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const updatedProject = await this.projectModel.findByIdAndUpdate(
      id,
      updateProjectDto,
      { new: true }
    );

    return updatedProject;
  }

  // Delete a project (with user validation)
  async deleteProject(id: string, userId: string): Promise<Projects> {
    const project = await this.projectModel.findOne({
      _id: id,
      user: userId
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const deletedProject = await this.projectModel.findByIdAndUpdate(
      id,
      { isDeletedProject: true },
      { new: true }
    ).select("-thumbail");

    return deletedProject;
  }

  // Auto-save canvas data (with user validation)
  async autoSaveCanvas(id: string, canvasData: { nodes: any[]; edges: any[]; thumbnail?: string; comments?: any[] }, userId: string): Promise<Projects> {
    const project = await this.projectModel.findOne({
      _id: id,
      user: userId
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const updateData: any = {
      canvasData: {
        nodes: canvasData.nodes,
        edges: canvasData.edges,
        lastSaved: new Date()
      }
    };

    // Update thumbnail if provided
    if (canvasData.thumbnail) {
      updateData.thumbail = canvasData.thumbnail;
      updateData.canvasData.thumbnail = canvasData.thumbnail;
    }

    // Update comments if provided
    if (canvasData.comments !== undefined) {
      updateData.comments = canvasData.comments;
    }

    const updatedProject = await this.projectModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    return updatedProject;
  }
}