import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

// Define the submission data type
interface SubmissionData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  ssn: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  employmentStatus: string;
  employer: string;
  jobTitle: string;
  annualIncome: string;
  monthlyHousing: string;
  bankName: string;
  accountType: string;
  yearsAtBank: string;
  cardType: string;
  creditLimit: string;
  termsAccepted: boolean;
  creditCheckAuthorized: boolean;
  submittedAt: string;
  receivedAt: string;
  ipAddress: string | null;
  userAgent: string | null;
}

// File path for storing submissions (in production, use a database)
const SUBMISSIONS_FILE = path.join(process.cwd(), 'data', 'submissions.json');

// Ensure the data directory exists
async function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

// Read existing submissions
async function readSubmissions(): Promise<SubmissionData[]> {
  try {
    const data = await fs.readFile(SUBMISSIONS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Write submissions to file
async function writeSubmissions(submissions: SubmissionData[]) {
  await ensureDataDir();
  await fs.writeFile(SUBMISSIONS_FILE, JSON.stringify(submissions, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = [
      'firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'ssn',
      'street', 'city', 'state', 'zip',
      'employmentStatus', 'annualIncome', 'monthlyHousing',
      'bankName', 'accountType', 'cardType',
      'termsAccepted', 'creditCheckAuthorized'
    ];
    
    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === '' || body[field] === null) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }
    
    // Validate SSN format (9 digits)
    const ssnDigits = body.ssn.replace(/\D/g, '');
    if (ssnDigits.length !== 9) {
      return NextResponse.json(
        { error: 'Invalid SSN format' },
        { status: 400 }
      );
    }
    
    // Validate phone format (10 digits)
    const phoneDigits = body.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      return NextResponse.json(
        { error: 'Invalid phone format' },
        { status: 400 }
      );
    }
    
    // Validate agreements
    if (!body.termsAccepted || !body.creditCheckAuthorized) {
      return NextResponse.json(
        { error: 'You must accept terms and authorize credit check' },
        { status: 400 }
      );
    }
    
    // Create submission record
    const submission: SubmissionData = {
      id: `APP-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      ...body,
      receivedAt: new Date().toISOString(),
      ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || null,
      userAgent: request.headers.get('user-agent') || null,
    };
    
    // Read existing submissions and add new one
    const submissions = await readSubmissions();
    submissions.push(submission);
    await writeSubmissions(submissions);
    
    // Log submission (in production, you might want to send to a logging service)
    console.log('New application submitted:', {
      id: submission.id,
      name: `${submission.firstName} ${submission.lastName}`,
      email: submission.email,
      cardType: submission.cardType,
      submittedAt: submission.submittedAt,
    });
    
    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully',
      applicationId: submission.id,
    });
    
  } catch (error) {
    console.error('Error processing application:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve submissions (protected in production)
export async function GET(request: NextRequest) {
  // In production, add authentication here
  const authHeader = request.headers.get('authorization');
  const adminKey = process.env.ADMIN_API_KEY;
  
  // Simple auth check (in production, use proper authentication)
  if (adminKey && authHeader !== `Bearer ${adminKey}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
  
  try {
    const submissions = await readSubmissions();
    
    // Return submissions without sensitive data (in production, be more careful)
    const sanitizedSubmissions = submissions.map(sub => ({
      id: sub.id,
      name: `${sub.firstName} ${sub.lastName}`,
      email: sub.email,
      cardType: sub.cardType,
      employmentStatus: sub.employmentStatus,
      annualIncome: sub.annualIncome,
      submittedAt: sub.submittedAt,
      receivedAt: sub.receivedAt,
    }));
    
    return NextResponse.json({
      count: submissions.length,
      submissions: sanitizedSubmissions,
    });
    
  } catch (error) {
    console.error('Error reading submissions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
