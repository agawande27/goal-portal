import { sendSuccess, sendError } from '../utils/response.js';
import { validateLogin, validateRegister } from '../validators/schemas.js';
import { AuthService } from '../services/AuthService.js';
import { AppError } from '../utils/errors.js';

export class AuthController {
  static async register(req, res, next) {
    try {
      const { error, value } = validateRegister(req.body);

      if (error) {
        return sendError(res, error.details[0].message, 400);
      }

      const result = await AuthService.register(value);
      sendSuccess(res, result, 'User registered successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { error, value } = validateLogin(req.body);

      if (error) {
        return sendError(res, error.details[0].message, 400);
      }

      const result = await AuthService.login(value.email, value.password);
      sendSuccess(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const user = await AuthService.getUserById(req.user.userId);
      sendSuccess(res, user, 'Profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { firstName, lastName, department } = req.body;

      const updateData = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (department) updateData.department = department;

      const user = await AuthService.updateProfile(req.user.userId, updateData);
      sendSuccess(res, user, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getAllUsers(req, res, next) {
    try {
      const { skip = 0, take = 10, role } = req.query;
      const result = await AuthService.getAllUsers(
        parseInt(skip),
        parseInt(take),
        role
      );

      sendSuccess(
        res,
        result.users,
        'Users retrieved successfully',
        200
      );
    } catch (error) {
      next(error);
    }
  }

  static async getManagerTeam(req, res, next) {
    try {
      const { skip = 0, take = 10 } = req.query;
      const result = await AuthService.getManagerTeam(
        req.user.userId,
        parseInt(skip),
        parseInt(take)
      );

      sendSuccess(res, result.employees, 'Team members retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}
