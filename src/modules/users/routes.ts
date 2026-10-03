import { Router } from 'express';
import { validate } from '../../common/middleware/validate';
import * as usersController from './controllers/user.controller';
import {
  createUserSchema,
  updateProfileSchema,
  userIdParamSchema,
  adminUpdateUserSchema,
} from './users.validation';

import { protect, restrictTo } from '../../common/middleware/auth';

const router = Router();

router.use(protect);

router.get('/', restrictTo('admin', 'owner'), usersController.getUsers);

router.get('/me', usersController.getMe);

router.patch(
  '/me',
  validate(updateProfileSchema),
  usersController.updateProfile,
);

router.get(
  '/:id',
  restrictTo('admin', 'owner'),
  validate(userIdParamSchema, 'params'),
  usersController.getUser,
);

router.patch(
  '/:id',
  restrictTo('admin', 'owner'),
  validate(userIdParamSchema, 'params'),
  validate(adminUpdateUserSchema),
  usersController.adminUpdateUser,
);

router.patch(
  '/:id/role',
  restrictTo('admin', 'owner'),
  validate(userIdParamSchema, 'params'),
  validate(adminUpdateUserSchema),
  usersController.adminUpdateUser,
);

router.delete(
  '/:id',
  restrictTo('admin', 'owner'),
  validate(userIdParamSchema, 'params'),
  usersController.deactivateUser,
);

export default router;
