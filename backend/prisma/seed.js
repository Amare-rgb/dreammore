// prisma/seed.js
/**
 * Seeds the admin account and sample users from environment variables.
 * Run with: npx prisma db seed   (or: node prisma/seed.js)
 *
 * Safe to re-run — it upserts, so it won't create duplicates.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================
  // 1. CREATE/UPDATE ADMIN USER
  // ============================================
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@dreammore.et').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const adminName = process.env.ADMIN_NAME || 'DreamMore Admin';
  const adminStudentId = process.env.ADMIN_STUDENT_ID || 'ADMIN-001';

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'ADMIN',
      studentId: adminStudentId,
      name: adminName,
    },
    create: {
      name: adminName,
      job: 'System Administrator',
      phone: 'N/A',
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      studentId: adminStudentId,
    },
  });

  console.log('✅ Admin account ready:');
  console.log(`   Email:     ${admin.email}`);
  console.log(`   Student ID: ${admin.studentId}`);
  console.log(`   Password:  ${adminPassword}  (from ADMIN_PASSWORD in .env)`);
  console.log('');

  // ============================================
  // 2. CREATE/UPDATE SAMPLE USERS
  // ============================================
  const sampleUsers = [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      studentId: 'STU-001',
      job: 'Software Developer',
      phone: '+251911000001',
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      studentId: 'STU-002',
      job: 'UX Designer',
      phone: '+251911000002',
    },
    {
      name: 'Bob Wilson',
      email: 'bob.wilson@example.com',
      studentId: 'STU-003',
      job: 'Project Manager',
      phone: '+251911000003',
    },
    {
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
      studentId: 'STU-004',
      job: 'Data Analyst',
      phone: '+251911000004',
    },
    {
      name: 'Charlie Brown',
      email: 'charlie.brown@example.com',
      studentId: 'STU-005',
      job: 'QA Engineer',
      phone: '+251911000005',
    },
  ];

  const userPassword = process.env.SAMPLE_USER_PASSWORD || 'password123';
  const userPasswordHash = await bcrypt.hash(userPassword, 10);

  console.log('📝 Creating sample users...');

  for (const userData of sampleUsers) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        name: userData.name,
        job: userData.job,
        phone: userData.phone,
        studentId: userData.studentId,
      },
      create: {
        name: userData.name,
        email: userData.email,
        passwordHash: userPasswordHash,
        job: userData.job,
        phone: userData.phone,
        role: 'USER',
        studentId: userData.studentId,
      },
    });
    console.log(`   ✅ ${user.name} (${user.email}) - Student ID: ${user.studentId}`);
  }

  console.log('');
  console.log('📝 Sample users password:', userPassword);
  console.log('');

  // ============================================
  // 3. CREATE SAMPLE EVENT (Optional)
  // ============================================
  const createSampleEvent = process.env.CREATE_SAMPLE_EVENT === 'true' || true;

  if (createSampleEvent) {
    console.log('📅 Creating sample event...');

    const sampleEvent = await prisma.event.upsert({
      where: { id: 'sample-event-001' },
      update: {},
      create: {
        id: 'sample-event-001',
        title: 'DreamMore Bootcamp 2024',
        description: 'Intensive training program for aspiring developers and designers.',
        date: new Date('2024-12-15T09:00:00.000Z'),
        requiredAttendance: 5,
        isActive: true,
        createdById: admin.id,
      },
    });

    console.log(`   ✅ Event created: ${sampleEvent.title}`);
    console.log(`      ID: ${sampleEvent.id}`);
    console.log(`      Date: ${sampleEvent.date.toLocaleDateString()}`);
    console.log(`      Required Attendance: ${sampleEvent.requiredAttendance}`);

    // ============================================
    // 4. ENROLL SAMPLE USERS IN EVENT (Optional)
    // ============================================
    const enrollUsers = process.env.ENROLL_USERS_IN_EVENT === 'true' || true;

    if (enrollUsers) {
      console.log('');
      console.log('📝 Enrolling sample users in event...');

      for (const userData of sampleUsers) {
        try {
          const user = await prisma.user.findUnique({
            where: { email: userData.email },
          });

          if (user) {
            await prisma.enrollment.upsert({
              where: {
                userId_eventId: {
                  userId: user.id,
                  eventId: sampleEvent.id,
                },
              },
              update: {
                status: 'ACTIVE',
              },
              create: {
                userId: user.id,
                eventId: sampleEvent.id,
                status: 'ACTIVE',
                appliedAt: new Date(),
              },
            });
            console.log(`   ✅ ${user.name} enrolled in ${sampleEvent.title}`);
          }
        } catch (error) {
          // Skip if already enrolled
        }
      }
    }
  }

  console.log('');
  console.log('✅ Seed completed successfully!');
  console.log('============================================');
  console.log('📊 Summary:');
  console.log(`   - Admin: ${admin.email} (${admin.studentId})`);
  console.log(`   - Sample Users: ${sampleUsers.length} created`);
  console.log(`   - Sample Event: ${createSampleEvent ? 'Created' : 'Skipped'}`);
  console.log('============================================');
  console.log('');
  console.log('🔐 Login Credentials:');
  console.log(`   Admin:     ${adminEmail} / ${adminPassword}`);
  console.log(`   Users:     any sample user email / ${userPassword}`);
  console.log('');
  console.log('💡 Tip: Change ADMIN_PASSWORD in .env and re-run seed to update.');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });