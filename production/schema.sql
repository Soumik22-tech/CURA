-- Production Database Schema for Neon PostgreSQL
-- Run these queries inside the Neon SQL Console to bootstrap your tables

-- 1. Create Patient Users Table
CREATE TABLE IF NOT EXISTS patient_users (
    id VARCHAR(255) PRIMARY KEY, -- Will correspond to Clerk User ID (e.g. "user_...")
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    age INT,
    gender VARCHAR(50),
    blood_group VARCHAR(20),
    allergies TEXT DEFAULT 'None reported',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Prescription History Table
CREATE TABLE IF NOT EXISTS prescription_history (
    id VARCHAR(255) PRIMARY KEY,
    patient_id VARCHAR(255) NOT NULL REFERENCES patient_users(id) ON DELETE CASCADE,
    doctor_name VARCHAR(255) NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    file_name VARCHAR(255),
    preview_url TEXT,
    blood_pressure VARCHAR(50),
    medical_instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Prescribed Medications Table
CREATE TABLE IF NOT EXISTS medications (
    id SERIAL PRIMARY KEY,
    prescription_id VARCHAR(255) NOT NULL REFERENCES prescription_history(id) ON DELETE CASCADE,
    medicine_name VARCHAR(255) NOT NULL,
    morning VARCHAR(50) DEFAULT '0',
    afternoon VARCHAR(50) DEFAULT '0',
    night VARCHAR(50) DEFAULT '0',
    instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create Prescribed Labs / Blood Tests Table
CREATE TABLE IF NOT EXISTS blood_tests (
    id SERIAL PRIMARY KEY,
    prescription_id VARCHAR(255) NOT NULL REFERENCES prescription_history(id) ON DELETE CASCADE,
    test_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
