# Phase 1 database design

The PostgreSQL schema is defined in `backend/prisma/schema.prisma`.

Phase 1 includes schools, users, roles, permissions, students, teachers, classes, sections, subjects, academic sessions, and audit logs. Every school-owned model includes a school relationship or is scoped through one. Unique constraints isolate admission numbers and class/subject names within a school.
