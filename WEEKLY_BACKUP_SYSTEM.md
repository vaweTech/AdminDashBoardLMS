# Weekly Backup System

## Overview
The system automatically stores all enquiries, new students, demo sessions, and revenue data every week in Firebase.

## Features

### 1. **Automatic Weekly Backups**
- Stores data from the past 7 days
- Runs automatically (can be configured with cron jobs)
- Prevents duplicate backups for the same week

### 2. **Manual Backup**
- Click "Backup" button in admin dashboard header
- Creates immediate backup of current week's data
- Shows confirmation with summary

### 3. **Data Stored**
Each weekly backup includes:
- ✅ All enquiries (with email list)
- ✅ All new students (with email list)
- ✅ All demo sessions (with email list)
- ✅ Weekly revenue summary
- ✅ Enquiry status breakdown
- ✅ Demo attendance statistics

## Usage

### Manual Backup (Admin Dashboard)
1. Login as admin
2. Go to Dashboard
3. Click "Backup" button in header
4. Confirm the backup
5. View summary of backed up data

### Email Export
1. Go to "Recent Enquiries" section
2. Click "Copy Emails" to copy all email addresses
3. Click "CSV" to download full enquiry data
4. Click "View Email List" to see individual emails

### Automatic Backup Setup

#### Option 1: Vercel Cron (Recommended)
Add to `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/admin/auto-backup",
    "schedule": "0 0 * * 0"
  }]
}
```

#### Option 2: External Cron Service
Setup a cron job to call:
```bash
curl -X GET https://your-domain.com/api/admin/auto-backup \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

Schedule: Every Sunday at midnight (0 0 * * 0)

## Environment Variables

Add to `.env.local`:
```env
CRON_SECRET=your-secret-key-here
```

## Backup Data Structure

```javascript
{
  weekStart: Timestamp,
  weekEnd: Timestamp,
  createdAt: Timestamp,
  backupType: "automatic" | "manual",
  
  summary: {
    totalEnquiries: number,
    totalNewStudents: number,
    totalDemoSessions: number,
    weeklyRevenue: number,
    attendedDemos: number,
    enquiryByStatus: {
      pending: number,
      contacted: number,
      demo_scheduled: number,
      enrolled: number,
      closed: number
    }
  },
  
  enquiries: [...], // Full enquiry data
  students: [...],  // Full student data
  demoSessions: [...], // Full demo session data
  
  emailLists: {
    enquiryEmails: [...],
    studentEmails: [...],
    demoEmails: [...]
  }
}
```

## Accessing Backups

### Via API
```javascript
const token = await auth.currentUser?.getIdToken();
const response = await fetch('/api/admin/weekly-backup', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### Via Firebase Console
1. Go to Firestore Database
2. Navigate to `weekly_backups` collection
3. View all backup documents
4. Access `emailLists` for quick email access

## Benefits

### For Admins
- ✅ Historical data preservation
- ✅ Easy email list access for marketing
- ✅ Weekly performance tracking
- ✅ Audit trail for enquiries and enrollments

### For Business
- ✅ Data retention compliance
- ✅ Performance analysis over time
- ✅ Lead tracking and follow-up
- ✅ Revenue trend analysis

## Email List Features

### Copy All Emails
```javascript
// Returns comma-separated list
"john@example.com, jane@example.com, mike@example.com"
```

### Export Formats
1. **Email List** - Comma-separated emails
2. **CSV** - Full data with all fields
3. **JSON** - Structured data export

### Use Cases
- Bulk email campaigns
- Newsletter subscriptions
- Follow-up reminders
- Marketing campaigns
- Weekly reports to stakeholders

## Troubleshooting

### Backup Not Creating
- Check admin authentication
- Verify Firebase permissions
- Check console for errors

### Email Export Not Working
- Ensure browser allows clipboard access
- Check network connectivity
- Verify enquiries exist in database

### Automatic Backup Not Running
- Verify cron job configuration
- Check CRON_SECRET environment variable
- Review Vercel deployment logs

## Best Practices

1. **Weekly Review**: Check backups every Monday
2. **Email Campaigns**: Export emails after backup
3. **Data Cleanup**: Archive old enquiries after backup
4. **Performance**: Review weekly trends for improvement
5. **Follow-up**: Use email lists for systematic follow-up

## Security

- Backups require admin authentication
- CRON_SECRET protects automatic backups
- Email data stored securely in Firebase
- Access controlled via role-based permissions

## Future Enhancements

- [ ] Email integration for automated newsletters
- [ ] WhatsApp bulk messaging integration
- [ ] SMS campaign support
- [ ] Advanced analytics with charts
- [ ] Monthly/yearly backup options
- [ ] Automatic cleanup of old backups

