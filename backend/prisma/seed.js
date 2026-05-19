import prisma from '../src/config/database.js';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create users
  const adminPassword = await bcrypt.hash('Admin@123', SALT_ROUNDS);
  const managerPassword = await bcrypt.hash('Manager@123', SALT_ROUNDS);
  const employeePassword = await bcrypt.hash('Employee@123', SALT_ROUNDS);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@goalportal.com' },
    update: {},
    create: {
      email: 'admin@goalportal.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      department: 'HR',
    },
  });

  console.log('✅ Admin created:', admin.email);

  // Create manager user
  const manager = await prisma.user.upsert({
    where: { email: 'manager@goalportal.com' },
    update: {},
    create: {
      email: 'manager@goalportal.com',
      password: managerPassword,
      firstName: 'John',
      lastName: 'Manager',
      role: 'MANAGER',
      department: 'Engineering',
    },
  });

  console.log('✅ Manager created:', manager.email);

  // Create employee users
  const employee1 = await prisma.user.upsert({
    where: { email: 'employee1@goalportal.com' },
    update: {},
    create: {
      email: 'employee1@goalportal.com',
      password: employeePassword,
      firstName: 'Alice',
      lastName: 'Developer',
      role: 'EMPLOYEE',
      department: 'Engineering',
      managerId: manager.id,
    },
  });

  const employee2 = await prisma.user.upsert({
    where: { email: 'employee2@goalportal.com' },
    update: {},
    create: {
      email: 'employee2@goalportal.com',
      password: employeePassword,
      firstName: 'Bob',
      lastName: 'Engineer',
      role: 'EMPLOYEE',
      department: 'Engineering',
      managerId: manager.id,
    },
  });

  console.log('✅ Employees created:', employee1.email, employee2.email);

  // Create cycles
  const goalSettingCycle = await prisma.cycle.upsert({
    where: {
      type_startDate: {
        type: 'GOAL_SETTING',
        startDate: new Date('2024-05-01'),
      },
    },
    update: {},
    create: {
      type: 'GOAL_SETTING',
      name: 'Goal Setting - May 2024',
      startDate: new Date('2024-05-01'),
      endDate: new Date('2024-05-31'),
      isActive: true,
    },
  });

  const q1Cycle = await prisma.cycle.upsert({
    where: {
      type_startDate: {
        type: 'Q1',
        startDate: new Date('2024-07-01'),
      },
    },
    update: {},
    create: {
      type: 'Q1',
      name: 'Q1 Check-in - July 2024',
      startDate: new Date('2024-07-01'),
      endDate: new Date('2024-09-30'),
      isActive: false,
    },
  });

  console.log('✅ Cycles created:', goalSettingCycle.name, q1Cycle.name);

  // Create goal sheets
  const goalSheet1 = await prisma.goalSheet.upsert({
    where: {
      userId_cycleId: {
        userId: employee1.id,
        cycleId: goalSettingCycle.id,
      },
    },
    update: {},
    create: {
      userId: employee1.id,
      cycleId: goalSettingCycle.id,
      status: 'APPROVED',
      totalWeightage: 100,
      approvedAt: new Date(),
      lockedAt: new Date(),
    },
  });

  console.log('✅ Goal sheet created for', employee1.firstName);

  // Create goals
  const goal1 = await prisma.goal.upsert({
    where: {
      id: 'goal_' + employee1.id + '_1',
    },
    update: {},
    create: {
      id: 'goal_' + employee1.id + '_1',
      goalSheetId: goalSheet1.id,
      createdById: employee1.id,
      thrustArea: 'Development',
      title: 'Complete Core Module Development',
      description: 'Develop and test the core authentication module for the portal',
      uomType: 'NUMERIC',
      target: 5,
      weightage: 40,
    },
  });

  const goal2 = await prisma.goal.upsert({
    where: {
      id: 'goal_' + employee1.id + '_2',
    },
    update: {},
    create: {
      id: 'goal_' + employee1.id + '_2',
      goalSheetId: goalSheet1.id,
      createdById: employee1.id,
      thrustArea: 'Testing',
      title: 'Achieve 90% Code Coverage',
      description: 'Write unit and integration tests to achieve 90% code coverage',
      uomType: 'PERCENTAGE',
      target: 90,
      weightage: 30,
    },
  });

  const goal3 = await prisma.goal.upsert({
    where: {
      id: 'goal_' + employee1.id + '_3',
    },
    update: {},
    create: {
      id: 'goal_' + employee1.id + '_3',
      goalSheetId: goalSheet1.id,
      createdById: employee1.id,
      thrustArea: 'Learning',
      title: 'Complete Advanced TypeScript Course',
      description: 'Complete the advanced TypeScript course by June 30',
      uomType: 'TIMELINE',
      target: 1,
      weightage: 30,
    },
  });

  console.log('✅ Goals created for', employee1.firstName);

  // Create approvals
  await prisma.goalApproval.upsert({
    where: { goalId: goal1.id },
    update: {},
    create: {
      goalId: goal1.id,
      goalSheetId: goalSheet1.id,
      approverId: manager.id,
      status: 'APPROVED',
      initialTarget: goal1.target,
      initialWeightage: goal1.weightage,
      modifiedTarget: goal1.target,
      modifiedWeightage: goal1.weightage,
      approvedAt: new Date(),
    },
  });

  await prisma.goalApproval.upsert({
    where: { goalId: goal2.id },
    update: {},
    create: {
      goalId: goal2.id,
      goalSheetId: goalSheet1.id,
      approverId: manager.id,
      status: 'APPROVED',
      initialTarget: goal2.target,
      initialWeightage: goal2.weightage,
      modifiedTarget: goal2.target,
      modifiedWeightage: goal2.weightage,
      approvedAt: new Date(),
    },
  });

  await prisma.goalApproval.upsert({
    where: { goalId: goal3.id },
    update: {},
    create: {
      goalId: goal3.id,
      goalSheetId: goalSheet1.id,
      approverId: manager.id,
      status: 'APPROVED',
      initialTarget: goal3.target,
      initialWeightage: goal3.weightage,
      modifiedTarget: goal3.target,
      modifiedWeightage: goal3.weightage,
      approvedAt: new Date(),
    },
  });

  console.log('✅ Goal approvals created');

  // Create quarterly updates
  await prisma.quarterlyUpdate.upsert({
    where: {
      goalId_cycleId: {
        goalId: goal1.id,
        cycleId: q1Cycle.id,
      },
    },
    update: {},
    create: {
      goalId: goal1.id,
      goalSheetId: goalSheet1.id,
      cycleId: q1Cycle.id,
      achievement: 4,
      status: 'ON_TRACK',
      progressScore: 80,
    },
  });

  console.log('✅ Quarterly updates created');

  console.log('✨ Database seeding completed successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('   Admin: admin@goalportal.com / Admin@123');
  console.log('   Manager: manager@goalportal.com / Manager@123');
  console.log('   Employee: employee1@goalportal.com / Employee@123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
