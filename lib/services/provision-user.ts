import type { PrismaClient, User } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedUserCurriculum } from "@/lib/services/seed-user-curriculum";

export type ProvisionInput = {
  email: string;
  name: string;
  password: string;
};

export async function provisionNewUser(
  prisma: PrismaClient,
  input: ProvisionInput,
): Promise<User> {
  const email = input.email.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      name: input.name.trim(),
      passwordHash,
      preferences: {
        create: {
          timezone: "Europe/London",
          programmeStartDate: new Date("2027-01-01"),
          restDayOfWeek: 5,
        },
      },
      studyGoals: {
        create: {
          dailyTargetMinutes: 180,
          weeklyTargetMinutes: 1080,
          studyDaysMask: 62,
        },
      },
    },
  });

  try {
    await seedUserCurriculum(prisma, user.id);
  } catch (error) {
    await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
    throw error;
  }

  return user;
}
