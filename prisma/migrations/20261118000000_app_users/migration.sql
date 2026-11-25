
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE "UserRole" AS ENUM (
  'STUDENT',
  'EMPLOYER',
  'ADMIN'
);

CREATE TYPE "UserStatus" AS ENUM (
  'ACTIVE',
  'SUSPENDED',
  'PENDING'
);

CREATE TABLE public.app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  email VARCHAR(255) NOT NULL UNIQUE,

  password_hash TEXT NOT NULL,

  full_name VARCHAR(150) NOT NULL,

  role "UserRole" NOT NULL DEFAULT 'STUDENT',

  status "UserStatus" NOT NULL DEFAULT 'PENDING',

  email_verified BOOLEAN NOT NULL DEFAULT FALSE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  last_login_at TIMESTAMPTZ
);

CREATE INDEX app_users_status_idx
ON public.app_users(status);

CREATE INDEX app_users_role_idx
ON public.app_users(role);
