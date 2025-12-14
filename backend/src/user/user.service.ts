import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from '../auth/schemas/user.schema';
import { UpdateUserDto } from '../auth/dto/update-user.dto';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';

@Injectable()
export class UserService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
    ) { }

    async findByEmail(email: string): Promise<User | null> {
        return await this.userModel.findOne({ email });
    }

    async getUserProfile(userId: string): Promise<any> {
        const user = await this.userModel.findById(userId).select('-password');
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }



    async updateUserProfile(updateUserDto: UpdateUserDto): Promise<any> {
        const user = await this.userModel.findById(updateUserDto.userId);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        const updateData: any = {};

        if (updateUserDto.fullName) {
            updateData.fullName = updateUserDto.fullName;
        }

        if (updateUserDto.email) {
            updateData.email = updateUserDto.email;
        }

        if (updateUserDto.role) {
            updateData.role = updateUserDto.role;
        }

        if (updateUserDto.password) {
            updateData.password = await bcrypt.hash(updateUserDto.password, 10);
        }

        if (updateUserDto.avatar) {
            updateData.avatar = updateUserDto.avatar;
        }

        const updatedUser = await this.userModel.findByIdAndUpdate(
            updateUserDto.userId,
            updateData,
            { new: true },
        ).select('-password');

        return updatedUser;
    }

    async updatePassword(email: string, newPassword: string): Promise<void> {
        console.log(email, newPassword)
        const user = await this.userModel.findOneAndUpdate(
            { email },
            { password: newPassword },
            { new: true }
        );

        if (!user) {
            throw new NotFoundException('User not found');
        }
    }
}