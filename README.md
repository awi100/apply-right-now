# APEX Credit Card Application

A modern, fully functional credit card application form built with Next.js 14, TypeScript, and Tailwind CSS. Ready for deployment on Vercel.

![APEX Credit Card Application](https://via.placeholder.com/800x400?text=APEX+Credit+Card+Application)

## Features

- **Multi-step form** with progress indicator
- **Real-time validation** with helpful error messages
- **Responsive design** that works on all devices
- **Accessible** form inputs and controls
- **Secure** data handling with server-side validation
- **File-based storage** (easily replaceable with a database)
- **Admin API** for retrieving submissions

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd credit-card-application
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment file:
   ```bash
   cp .env.example .env.local
   ```

4. Update the environment variables in `.env.local`

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment to Vercel

### Option 1: Deploy with Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy:
   ```bash
   vercel
   ```

### Option 2: Deploy via GitHub

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Configure environment variables (if any)
6. Click "Deploy"

### Environment Variables on Vercel

Set these in your Vercel project settings:

| Variable | Description | Required |
|----------|-------------|----------|
| `ADMIN_API_KEY` | API key for accessing submissions | Optional |

## API Endpoints

### POST /api/submit

Submit a new credit card application.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john@example.com",
  "phone": "(555) 123-4567",
  "dateOfBirth": "1990-01-15",
  "ssn": "123-45-6789",
  "street": "123 Main St",
  "apt": "4B",
  "city": "New York",
  "state": "NY",
  "zip": "10001",
  "employmentStatus": "employed",
  "employer": "Acme Corp",
  "jobTitle": "Engineer",
  "annualIncome": "75,000",
  "monthlyHousing": "1,500",
  "bankName": "Chase",
  "accountType": "checking",
  "yearsAtBank": "3-5",
  "cardType": "gold",
  "creditLimit": "10,000",
  "termsAccepted": true,
  "creditCheckAuthorized": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "applicationId": "APP-1705123456789-A1B2C"
}
```

### GET /api/submit

Retrieve all submissions (requires `ADMIN_API_KEY`).

**Headers:**
```
Authorization: Bearer your-api-key
```

**Response:**
```json
{
  "count": 5,
  "submissions": [
    {
      "id": "APP-1705123456789-A1B2C",
      "name": "John Smith",
      "email": "john@example.com",
      "cardType": "gold",
      "employmentStatus": "employed",
      "annualIncome": "75,000",
      "submittedAt": "2024-01-13T10:30:00.000Z",
      "receivedAt": "2024-01-13T10:30:00.123Z"
    }
  ]
}
```

## Production Considerations

### Database Storage

For production, replace the file-based storage with a database:

1. **Vercel Postgres** - Serverless PostgreSQL
2. **PlanetScale** - MySQL-compatible serverless
3. **MongoDB Atlas** - NoSQL option
4. **Supabase** - PostgreSQL with extras

### Security Enhancements

1. **Rate Limiting:** Add rate limiting to prevent abuse
2. **CAPTCHA:** Add reCAPTCHA or hCaptcha to prevent bots
3. **Encryption:** Encrypt sensitive data (SSN) at rest
4. **Audit Logging:** Log all access to sensitive data
5. **PCI Compliance:** If storing card data, ensure PCI DSS compliance

### Email Notifications

Add email notifications using:
- **Resend** - Modern email API
- **SendGrid** - Popular email service
- **AWS SES** - Cost-effective at scale

## Form Sections

1. **Personal Information**
   - Name, email, phone
   - Date of birth, SSN

2. **Residential Address**
   - Street, apt/suite
   - City, state, ZIP

3. **Employment & Income**
   - Employment status
   - Employer, job title
   - Annual income, monthly housing

4. **Banking & Card Preferences**
   - Primary bank
   - Account type
   - Card selection (Standard, Gold, Platinum)
   - Requested credit limit

5. **Review & Submit**
   - Summary of all information
   - Terms acceptance
   - Credit check authorization

## Customization

### Branding

Update the branding in `app/page.tsx`:
- Change "APEX" to your brand name
- Update colors in `tailwind.config.ts`
- Modify card options and details

### Form Fields

Add or remove fields by:
1. Updating the `FormData` type in `app/page.tsx`
2. Modifying the form JSX for each step
3. Updating validation in `validateStep()`
4. Adjusting the API validation in `app/api/submit/route.ts`

## License

MIT License - feel free to use for your own projects.

## Support

For issues or questions, please open an issue on GitHub.
