import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/database.js";

const router = Router();

const registerSchema = z.object({
  schoolName: z.string().min(2).max(120),
  name: z.string().min(2).max(120),
  email: z.email(),
  password: z.string().min(8).max(72)
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1)
});

router.post("/register", async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid registration details", errors: parsed.error.flatten() });
    return;
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (existing) {
      res.status(409).json({ message: "An account already exists with this email" });
      return;
    }

    const school = await prisma.school.create({ data: { name: parsed.data.schoolName } });
    const role = await prisma.role.upsert({
      where: { name: "SCHOOL_ADMIN" },
      create: { name: "SCHOOL_ADMIN", description: "Manages one school" },
      update: {}
    });
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        schoolId: school.id,
        roleId: role.id
      },
      include: { role: true, school: true }
    });

    const token = jwt.sign(
      { userId: user.id, schoolId: user.schoolId, role: user.role.name },
      process.env.JWT_SECRET || "development-only-secret",
      { expiresIn: "7d" }
    );
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role.name, school: user.school }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid login details" });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
      include: { role: true, school: true }
    });
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, schoolId: user.schoolId, role: user.role.name },
      process.env.JWT_SECRET || "development-only-secret",
      { expiresIn: "7d" }
    );
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role.name, school: user.school }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed" });
  }
});

router.post("/logout", (_req: Request, res: Response) => {
  res.json({ message: "Logged out successfully" });
});

export default router;
