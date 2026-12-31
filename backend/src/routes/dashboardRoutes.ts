import { Router, type Response } from "express";
import { prisma } from "../config/database.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req: AuthenticatedRequest, res: Response) => {
  if (!req.auth?.schoolId) {
    res.status(403).json({ message: "A school account is required" });
    return;
  }

  const [students, teachers, classes, activeSession] = await Promise.all([
    prisma.student.count({ where: { schoolId: req.auth.schoolId, isActive: true } }),
    prisma.teacher.count({ where: { schoolId: req.auth.schoolId } }),
    prisma.class.count({ where: { schoolId: req.auth.schoolId } }),
    prisma.academicSession.findFirst({ where: { schoolId: req.auth.schoolId, isActive: true } })
  ]);

  res.json({
    totals: { students, teachers, classes, examinations: 0, questionPapers: 0, averagePerformance: 0 },
    attendanceOverview: { present: 0, absent: 0, leave: 0 },
    recentActivities: [],
    activeSession
  });
});

export default router;
