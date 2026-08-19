import { PrismaClient, Role, Severity, Status, VoteType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean database
  await prisma.vote.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.statusTimeline.deleteMany();
  await prisma.report.deleteMany();
  await prisma.user.deleteMany();
  await prisma.ward.deleteMany();

  // 2. Create Wards
  const ward1 = await prisma.ward.create({
    data: {
      name: 'Vasanth Nagar (Ward 93)',
      constituency: 'Shivajinagar',
      mlaName: 'Rizwan Arshad',
      councillorName: 'S. P. Hemalatha',
      responsibleDepartment: 'BBMP Public Works & Health',
    },
  });

  const ward2 = await prisma.ward.create({
    data: {
      name: 'Shanti Nagar (Ward 117)',
      constituency: 'Shanti Nagar',
      mlaName: 'N. A. Haris',
      councillorName: 'P. Sowmya',
      responsibleDepartment: 'BWSSB & BBMP Sanitation',
    },
  });

  const ward3 = await prisma.ward.create({
    data: {
      name: 'Indiranagar (Ward 80)',
      constituency: 'C. V. Raman Nagar',
      mlaName: 'S. Raghu',
      councillorName: 'Anand Kumar',
      responsibleDepartment: 'BESCOM & BBMP Waste Management',
    },
  });

  console.log('Wards seeded successfully.');

  // 3. Create Users (Admins and Citizens)
  // User IDs match mock Firebase UIDs for ease of login testing
  const admin = await prisma.user.create({
    data: {
      id: 'mock-admin-uid-12345',
      email: 'admin@civicai.gov',
      fullName: 'Officer Vikram Singh',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      role: Role.ADMIN,
      points: 50,
    },
  });

  const citizen1 = await prisma.user.create({
    data: {
      id: 'mock-citizen-uid-67890',
      email: 'likhith@gmail.com',
      fullName: 'Likhith Gowda',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
      role: Role.CITIZEN,
      points: 120,
    },
  });

  const citizen2 = await prisma.user.create({
    data: {
      id: 'mock-citizen-uid-abcde',
      email: 'priya.sharma@gmail.com',
      fullName: 'Priya Sharma',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
      role: Role.CITIZEN,
      points: 40,
    },
  });

  console.log('Users seeded.');

  // 4. Create Reports
  const reportsData = [
    {
      userId: citizen1.id,
      title: 'Massive Pothole near Central Library',
      description: 'A deep pothole has formed in the middle of the road, causing two-wheelers to slip. Highly dangerous during heavy rains.',
      category: 'Roads & Infrastructure',
      severity: Severity.HIGH,
      status: Status.IN_PROGRESS,
      latitude: 12.9716,
      longitude: 77.5946,
      imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
      wardId: ward1.id,
    },
    {
      userId: citizen2.id,
      title: 'Overflowing Sewage near Park Entrance',
      description: 'Raw sewage water has been bubbling up from a manhole for the past three days. Terrible smell and health hazard.',
      category: 'Water & Sewage',
      severity: Severity.CRITICAL,
      status: Status.PENDING,
      latitude: 12.9634,
      longitude: 77.5982,
      imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
      wardId: ward2.id,
    },
    {
      userId: citizen1.id,
      title: 'Broken Streetlights on 100ft Road',
      description: 'An entire stretch of 4 streetlights is dead, leaving the street completely dark at night. Safety concern for pedestrians.',
      category: 'Electricity & Lighting',
      severity: Severity.MEDIUM,
      status: Status.UNDER_REVIEW,
      latitude: 12.9784,
      longitude: 77.6408,
      imageUrl: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=600',
      wardId: ward3.id,
    },
    {
      userId: citizen2.id,
      title: 'Illegal Garbage Dumping Ground',
      description: 'Trash is piled high on the sidewalk. Dogs and cows are scattering it. Action needed to clear and place a warning board.',
      category: 'Garbage & Sanitation',
      severity: Severity.MEDIUM,
      status: Status.RESOLVED,
      latitude: 12.9722,
      longitude: 77.6025,
      imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
      resolvedImageUrl: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=80&w=600',
      wardId: ward1.id,
    },
  ];

  for (const reportData of reportsData) {
    const report = await prisma.report.create({
      data: reportData,
    });

    // Create status timelines
    await prisma.statusTimeline.create({
      data: {
        reportId: report.id,
        status: Status.PENDING,
        notes: 'Report registered successfully by Citizen.',
      },
    });

    if (report.status !== Status.PENDING) {
      await prisma.statusTimeline.create({
        data: {
          reportId: report.id,
          status: report.status,
          notes: `Issue updated to ${report.status} by local ward administrator.`,
        },
      });
    }

    // Add upvotes
    if (report.status !== Status.RESOLVED) {
      await prisma.vote.create({
        data: {
          userId: citizen2.id,
          reportId: report.id,
          type: VoteType.UPVOTE,
        },
      });
    }

    // Add a comment
    await prisma.comment.create({
      data: {
        reportId: report.id,
        userId: citizen2.id,
        content: 'I live nearby and can confirm this is a major issue! Thanks for reporting.',
      },
    });
  }

  console.log('Civic issue reports seeded.');
  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
