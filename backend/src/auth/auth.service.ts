import { Injectable, ConflictException, UnauthorizedException, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User, UserRole } from './schemas/user.schema';
import { SignUpDto, SignInDto, VerifyEmailDto } from './dto/user.dto';
import { MailService } from '../mail/mail.service';
import { UserService } from 'src/user/user.service';
import { BlacklistedTokenService } from './blacklisted-token.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class AuthService {
	constructor(
		@InjectModel(User.name) private userModel: Model<User>,
		@Inject(forwardRef(() => UserService)) private readonly userService: UserService,
		private jwtService: JwtService,
		private mailService: MailService,
		private blacklistedTokenService: BlacklistedTokenService,
	) { }

	async signUp(signUpDto: SignUpDto): Promise<{ message: string }> {
		const { fullName, email, password } = signUpDto;

		const existingUser = await this.userModel.findOne({ email });
		if (existingUser) {
			throw new ConflictException('Email already exists');
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		const verificationToken = uuidv4();
		const tokenExpires = new Date();
		tokenExpires.setHours(tokenExpires.getHours() + 24); // Token expires in 24 hours

		const newUser = new this.userModel({
			fullName,
			email,
			password: hashedPassword,
			emailVerificationToken: verificationToken,
			emailVerificationTokenExpires: tokenExpires,
		});

		await newUser.save();

		// Send verification email - wrap in try-catch so email failure doesn't break signup
		try {
			await this.mailService.sendVerificationEmail(email, verificationToken);
		} catch (error) {
			// Log the error but don't fail the signup process
			console.error('Failed to send verification email to', email, ':', error.message || error);
			// User is still created successfully, they just won't receive the email
			// Note: Check your MAIL_HOST, MAIL_USER, and MAIL_PASSWORD environment variables
		}

		return { message: 'User registered. Please check your email to verify your account.' };
	}

	async verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<{ message: string, accessToken: string, refreshToken: string }> {
		const { token, role, source } = verifyEmailDto;

		const user = await this.userModel.findOne({
			emailVerificationToken: token,
			emailVerificationTokenExpires: { $gt: new Date() }
		});

		if (!user) {
			throw new NotFoundException('Invalid or expired verification token');
		}

		user.isEmailVerified = true;
		user.emailVerificationToken = null;
		user.emailVerificationTokenExpires = null;
		user.role = role as UserRole;
		user.source = source;

		await user.save();

		const accessToken = this.jwtService.sign({
			id: user._id,
			email: user.email,
			role: user.role,
		});

		const refreshToken = this.jwtService.sign({
			id: user.id, email: user.email,
			role: user.role,
		}, { expiresIn: '7d' });

		return { message: 'Email verified successfully', accessToken: accessToken, refreshToken: refreshToken };
	}

	async signIn(signInDto: SignInDto): Promise<{ accessToken: string, refreshToken: string, user: any }> {
		const { email, password } = signInDto;

		const user = await this.userModel.findOne({ email });
		if (!user) {
			throw new UnauthorizedException('Invalid credentials');
		}

		if (!user.isEmailVerified) {
			throw new UnauthorizedException('Please verify your email first');
		}

		const isPasswordMatched = await bcrypt.compare(password, user.password);
		if (!isPasswordMatched) {
			throw new UnauthorizedException('Invalid credentials');
		}

		const accessToken = this.jwtService.sign({
			id: user._id,
			email: user.email,
			role: user.role,
		});

		const refreshToken = this.jwtService.sign({
			id: user.id, email: user.email,
			role: user.role,
		}, { expiresIn: '7d' });

		const userData = {
			_id: user._id,
			fullName: user.fullName,
			email: user.email,
			role: user.role,
			avatar: user.avatar,
			isEmailVerified: user.isEmailVerified,
		};

		return { accessToken, refreshToken, user: userData };
	}

	async refreshToken(token: string) {
		try {
			const decoded = this.jwtService.verify(token);
			const newAccessToken = this.jwtService.sign({ id: decoded.id });
			return { accessToken: newAccessToken };
		} catch {
			throw new UnauthorizedException('Invalid refresh token');
		}
	}

	async logout(token: string) {
		const decodedToken = this.jwtService.decode(token) as { exp: number };
		if (!decodedToken) {
			throw new UnauthorizedException('Invalid token');
		}

		const expiresAt = new Date(decodedToken.exp * 1000); // Convert to milliseconds

		// Add token to blacklist
		await this.blacklistedTokenService.addToBlacklist(token, expiresAt);

		return { message: 'Logged out successfully' };
	}

	async forgotPassword(email: string) {
		const user = await this.userService.findByEmail(email);
		if (!user) return { message: 'If email exists, a reset link will be sent' };

		const token = this.jwtService.sign({ email }, { expiresIn: '1h' });
		await this.mailService.sendPasswordReset(email, token);

		return { message: 'Password reset link sent' };
	}

	async resetPassword(token: string, newPassword: string) {
		try {
			const decoded = this.jwtService.verify(token);
			const hashedPassword = await bcrypt.hash(newPassword, 10);
			console.log(decoded.email)
			await this.userService.updatePassword(decoded.email, hashedPassword);
			return { message: 'Password reset successful' };
		} catch {
			throw new UnauthorizedException('Invalid or expired token');
		}
	}

	async isProfileExist(email: string): Promise<any> {
		const user = await this.userModel.findOne({ email });
		if (user) {
			const accessToken = this.jwtService.sign({
				id: user._id,
				email: user.email,
				role: user.role,
			});

			const refreshToken = this.jwtService.sign({
				id: user.id, email: user.email,
				role: user.role,
			}, { expiresIn: '7d' });

			const userData = {
				_id: user._id,
				fullName: user.fullName,
				email: user.email,
				role: user.role,
				avatar: user.avatar,
				isEmailVerified: user.isEmailVerified,
			};

			return { accessToken, refreshToken, user: userData };
		} else {
			return false;
		}
	}

	async createUserProfile(createUserDto: CreateUserDto): Promise<any> {
		const { fullName, email, password, avatar, isEmailVerified } = createUserDto;
		const user = await this.userModel.findOne({ email });
		if (user) {
			throw new ConflictException('Email already exists')
		}
		const createData: any = new this.userModel({
			fullName: fullName,
			email: email,
			password: await bcrypt.hash(password, 10),
			avatar: avatar,
			isEmailVerified: isEmailVerified
		});

		await createData.save();

		const accessToken = this.jwtService.sign({
			id: createData._id,
			email: createData.email,
			role: createData.role,
		});

		const refreshToken = this.jwtService.sign({
			id: createData.id, email: createData.email,
			role: createData.role,
		}, { expiresIn: '7d' });

		const userData = {
			_id: createData._id,
			fullName: createData.fullName,
			email: createData.email,
			role: createData.role,
			avatar: createData.avatar,
			isEmailVerified: createData.isEmailVerified,
		};

		return { accessToken, refreshToken, user: userData };
	}
}