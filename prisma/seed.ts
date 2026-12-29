import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const branch = await prisma.branch.upsert({
    where: { slug: "indiranagar-flagship" },
    update: {},
    create: {
      name: "PulseForge Athletic Club — Indiranagar",
      slug: "indiranagar-flagship",
      address: "100 Feet Road, HAL 2nd Stage, Indiranagar",
      city: "Bengaluru",
      timezone: "Asia/Kolkata",
      currency: "INR",
    },
  });

  const ownerHash = await bcrypt.hash("Admin@123", 10);
  const memberHash = await bcrypt.hash("Member@123", 10);

  const owner = await prisma.user.upsert({
    where: { email: "owner@pulseforge.in" },
    update: {},
    create: {
      email: "owner@pulseforge.in",
      phone: "+91 98450 11001",
      fullName: "Vikram Mehta",
      passwordHash: ownerHash,
      role: "OWNER",
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.staffProfile.upsert({
    where: { userId: owner.id },
    update: {},
    create: {
      userId: owner.id,
      branchId: branch.id,
      title: "Founder & Head Coach",
      bio: "CSCS certified strength coach with 12+ years in athletic performance.",
      specialties: ["Strength", "Olympic Lifting", "Mobility"],
    },
  });

  const frontDesk = await prisma.user.upsert({
    where: { email: "desk@pulseforge.in" },
    update: {},
    create: {
      email: "desk@pulseforge.in",
      phone: "+91 98450 11002",
      fullName: "Ananya Rao",
      passwordHash: ownerHash,
      role: "FRONT_DESK",
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.staffProfile.upsert({
    where: { userId: frontDesk.id },
    update: {},
    create: {
      userId: frontDesk.id,
      branchId: branch.id,
      title: "Member Experience Lead",
      specialties: ["Onboarding", "Check-in"],
    },
  });

  const trainerUser = await prisma.user.upsert({
    where: { email: "coach.arjun@pulseforge.in" },
    update: {},
    create: {
      email: "coach.arjun@pulseforge.in",
      phone: "+91 98450 11003",
      fullName: "Arjun Nair",
      passwordHash: ownerHash,
      role: "TRAINER",
      emailVerifiedAt: new Date(),
    },
  });

  const trainer = await prisma.staffProfile.upsert({
    where: { userId: trainerUser.id },
    update: {},
    create: {
      userId: trainerUser.id,
      branchId: branch.id,
      title: "Senior HIIT & Conditioning Coach",
      bio: "Former national track athlete specializing in metabolic conditioning.",
      specialties: ["HIIT", "MetCon", "Kettlebells"],
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: "rohan.sharma@example.in" },
    update: {},
    create: {
      email: "rohan.sharma@example.in",
      phone: "+91 99001 22334",
      fullName: "Rohan Sharma",
      passwordHash: memberHash,
      role: "MEMBER",
      marketingOptIn: true,
      emailVerifiedAt: new Date(),
    },
  });

  const member = await prisma.memberProfile.upsert({
    where: { userId: memberUser.id },
    update: {},
    create: {
      userId: memberUser.id,
      homeBranchId: branch.id,
      memberCode: "PF-1001",
      emergencyName: "Priya Sharma",
      emergencyPhone: "+91 99001 22335",
      fitnessGoals: { primaryGoal: "Strength & Hypertrophy", experience: "Intermediate" },
      status: "ACTIVE",
    },
  });

  const proPlan = await prisma.membershipPlan.upsert({
    where: { slug: "pro-performance-monthly" },
    update: {},
    create: {
      branchId: branch.id,
      name: "Pro Performance",
      slug: "pro-performance-monthly",
      description: "Full gym floor + unlimited group HIIT, Yoga & Strength classes.",
      billingCycle: "MONTHLY",
      pricePaise: 349900,
      initiationFeePaise: 0,
      features: ["24/7 QR Access", "Unlimited Group Classes", "1 PT Assessment / mo", "Sauna & Recovery Zone"],
      autoRenew: true,
    },
  });

  await prisma.membershipPlan.upsert({
    where: { slug: "essential-floor-monthly" },
    update: {},
    create: {
      branchId: branch.id,
      name: "Essential Floor",
      slug: "essential-floor-monthly",
      description: "Open gym floor access with Olympic racks, cardio deck & locker rooms.",
      billingCycle: "MONTHLY",
      pricePaise: 199900,
      initiationFeePaise: 50000,
      classCreditsPerCycle: 2,
      features: ["Open Gym 5AM–11PM", "2 Group Classes / mo", "Digital QR Pass"],
      autoRenew: true,
    },
  });

  await prisma.membershipPlan.upsert({
    where: { slug: "annual-elite" },
    update: {},
    create: {
      branchId: branch.id,
      name: "Annual Elite",
      slug: "annual-elite",
      description: "Best value annual commitment with priority waitlists & guest passes.",
      billingCycle: "ANNUAL",
      pricePaise: 2999900,
      initiationFeePaise: 0,
      features: ["Unlimited Everything", "4 Guest Passes / yr", "Priority Class Waitlist", "Quarterly InBody Scan"],
      autoRenew: true,
    },
  });

  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  await prisma.subscription.upsert({
    where: { gatewaySubId: "sub_seed_rohan_001" },
    update: {},
    create: {
      memberId: member.id,
      planId: proPlan.id,
      gatewayProvider: "RAZORPAY",
      gatewaySubId: "sub_seed_rohan_001",
      status: "ACTIVE",
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
    },
  });

  const waiverBody = `# PulseForge Athletic Club — Liability Waiver & PAR-Q\n\nI voluntarily participate in physical training and assume all inherent risks of strength, conditioning, and group fitness activities. I confirm I have no undisclosed medical conditions preventing safe exercise.`;
  const waiverHash = crypto.createHash("sha256").update(waiverBody).digest("hex");

  const template = await prisma.waiverTemplate.create({
    data: {
      name: "Standard Membership Liability Waiver & PAR-Q",
      isRequired: true,
      versions: {
        create: {
          versionNumber: 1,
          bodyMarkdown: waiverBody,
          contentSha256: waiverHash,
        },
      },
    },
    include: { versions: true },
  });

  await prisma.waiverSignature.create({
    data: {
      memberId: member.id,
      waiverVersionId: template.versions[0].id,
      signatureType: "TYPED",
      signatureDataUrl: "Rohan Sharma",
      ipAddress: "127.0.0.1",
      userAgent: "SeedScript/1.0",
    },
  });

  const hiitType = await prisma.classType.create({
    data: {
      name: "MetCon HIIT 45",
      description: "High-intensity interval training with kettlebells, sleds & rowers.",
      durationMinutes: 45,
      defaultCapacity: 16,
      intensity: "High",
    },
  });

  const tomorrow9am = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 7, 0, 0);
  await prisma.classSession.create({
    data: {
      branchId: branch.id,
      classTypeId: hiitType.id,
      trainerId: trainer.id,
      roomName: "Turf Arena A",
      startsAt: tomorrow9am,
      endsAt: new Date(tomorrow9am.getTime() + 45 * 60 * 1000),
      capacity: 16,
    },
  });

  console.log("Seeded PulseForge Athletic Club successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
