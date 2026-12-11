# CampusMind Database Setup

This project now uses MySQL database to store all campus data instead of hardcoded TypeScript files.

## Database Configuration

### Prerequisites
- MySQL Server installed and running
- Node.js and npm installed

### Database Setup

1. **Create MySQL Database:**
   ```sql
   CREATE DATABASE campusmind;
   ```

2. **Update Environment Variables:**
   The `.env` file is already configured with:
   ```
   DATABASE_URL="mysql://root:rakesh@2006@localhost:3306/campusmind"
   ```

3. **Install Dependencies:**
   ```bash
   ```

4. **Generate Prisma Client:**
   ```bash
   ```

5. **Run Database Migration:**
   ```bash
   ```

6. **Seed Database with Initial Data:**
   ```bash
   ```

## Database Schema

The database contains the following tables:

- **students**: Student information (500 records)
- **faculty**: Faculty member information (100 records)
- **courses**: Course catalog (46 courses)
- **attendance_records**: Student attendance data
- **audit_logs**: System activity logs
- **custom_agents**: AI agent configurations
- **custom_records**: Custom data records

## Available Scripts


## Data Synchronization

When you modify data through the application UI:

1. **Create/Update/Delete operations** are automatically saved to the MySQL database
2. **Local state** is updated immediately for responsive UI
3. **Database operations** happen asynchronously in the background
4. **Error handling** ensures data consistency

## API Testing

Test database connectivity:
```bash
```

Expected response:
```json
{
  "message": "Database connection successful!",
  "counts": {
    "students": 500,
    "courses": 46,
    "faculty": 100
  }
}
```

## Troubleshooting

### Connection Issues
- Ensure MySQL server is running
- Verify database credentials in `.env`
- Check that `campusmind` database exists

### Migration Issues
- Ensure MySQL user has proper permissions

### Data Issues

## Backup & Restore

To backup data:
```bash
```

To restore:
```bash
```
