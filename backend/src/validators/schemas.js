import Joi from 'joi';

// Auth Validators
export const validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  });
  return schema.validate(data);
};

export const validateRegister = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    role: Joi.string().valid('EMPLOYEE', 'MANAGER', 'ADMIN').default('EMPLOYEE'),
    department: Joi.string().optional(),
    managerId: Joi.string().optional(),
  });
  return schema.validate(data);
};

// Goal Validators
export const validateGoal = (data) => {
  const schema = Joi.object({
    thrustArea: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().optional(),
    uomType: Joi.string().valid('NUMERIC', 'PERCENTAGE', 'TIMELINE', 'ZERO_BASED').required(),
    target: Joi.number().positive().required(),
    weightage: Joi.number().min(10).max(100).required(),
  });
  return schema.validate(data);
};

export const validateGoalSheet = (data) => {
  const schema = Joi.object({
    cycleId: Joi.string().required(),
    goals: Joi.array().items(Joi.object()).required(),
  });
  return schema.validate(data);
};

// Quarterly Update Validators
export const validateQuarterlyUpdate = (data) => {
  const schema = Joi.object({
    achievement: Joi.number().required(),
    status: Joi.string().valid('NOT_STARTED', 'ON_TRACK', 'COMPLETED').required(),
    comments: Joi.string().optional(),
  });
  return schema.validate(data);
};

// Cycle Validators
export const validateCycle = (data) => {
  const schema = Joi.object({
    type: Joi.string().valid('GOAL_SETTING', 'Q1', 'Q2', 'Q3', 'Q4').required(),
    name: Joi.string().required(),
    startDate: Joi.date().required(),
    endDate: Joi.date().min(Joi.ref('startDate')).required(),
  });
  return schema.validate(data);
};
