# Seeder Scripts Documentation

This directory contains seeder scripts for populating the database with initial data.

## Available Seeders

### 1. Supervision Templates Seeder

**Script:** `seed-supervision-templates.ts`

**Purpose:** Seeds default supervision templates (Weekly Monitoring and Formal Supervision) for the active academic year.

**Command:**
```bash
npm run seed:supervision-templates
```

**Prerequisites:**
1. Database must be running and accessible
2. Migrations must be run (`npm run migration:run`)
3. An active academic year must exist in the database
4. At least one principal user must exist in the database

**What it does:**
- Creates a "Weekly Monitoring" template with 4 sections:
  - Kelengkapan Administrasi (2 indicators)
  - Materi Pembelajaran (2 indicators)
  - Asesmen (2 indicators)
  - Catatan Tambahan (1 indicator)
  
- Creates a "Formal Supervision" template with 5 sections:
  - Perencanaan Pembelajaran (4 indicators)
  - Pelaksanaan Pembelajaran (6 indicators)
  - Penilaian dan Evaluasi (3 indicators)
  - Profesionalisme Guru (3 indicators)
  - Catatan dan Rekomendasi (2 indicators)

**Scoring Rules:**
- Weekly Monitoring: 4 categories (Sangat Baik, Baik, Cukup, Perlu Perbaikan)
- Formal Supervision: 5 categories (Amat Baik, Baik, Cukup, Kurang, Sangat Kurang)

**Safety:**
- The seeder checks if templates already exist for the current academic year
- If templates exist, it skips creation to avoid duplicates
- Safe to run multiple times

**Output:**
```
✅ Database connection established
📅 Using academic year: 2024/2025 - SEMESTER_1
👤 Using principal: Admin Name (admin@example.com)
✅ Weekly Monitoring template created successfully
   - Sections: 4
   - Total indicators: 7
✅ Formal Supervision template created successfully
   - Sections: 5
   - Total indicators: 18
🎉 Template seeding completed successfully!
```

### 2. Admin Seeder

**Script:** `seed-admin.ts`

**Command:**
```bash
npm run seed:admin
```

Creates a default principal user for testing.

### 3. Super Admin Seeder

**Script:** `seed-super-admin.ts`

**Command:**
```bash
npm run seed:super-admin
```

Creates a super admin user for system administration.

## Running Seeders in Order

For a fresh database setup, run seeders in this order:

```bash
# 1. Run migrations
npm run migration:run

# 2. Create admin/principal user
npm run seed:admin

# 3. Create academic year (manual or via API)
# POST /api/academic-years
# {
#   "year": "2024/2025",
#   "semester": "SEMESTER_1",
#   "startDate": "2024-07-01",
#   "endDate": "2024-12-31",
#   "isActive": true
# }

# 4. Seed supervision templates
npm run seed:supervision-templates
```

## Troubleshooting

### Error: "No active academic year found"
**Solution:** Create an academic year first via the API or admin panel.

### Error: "No principal user found"
**Solution:** Run `npm run seed:admin` first to create a principal user.

### Error: "Database connection failed"
**Solution:** 
- Check if PostgreSQL is running
- Verify `.env` file has correct database credentials
- Ensure database exists: `createdb sevira_lms`

### Error: "Template already exists"
**Solution:** This is not an error - the seeder is designed to skip existing templates. If you want to recreate templates, delete them first via the API or database.

## Development Notes

### Adding New Templates

To add new templates to the seeder:

1. Create a new function similar to `createWeeklyMonitoringTemplate()`
2. Define the structure with sections and indicators
3. Define the scoring rules
4. Add the template creation logic in `seedSupervisionTemplates()`

### Template Structure

```typescript
{
  sections: [
    {
      id: "uuid",
      name: "Section Name",
      description: "Section description",
      orderIndex: 1,
      indicators: [
        {
          id: "uuid",
          name: "Indicator Name",
          description: "Indicator description",
          scoringType: "SCALE_0_2" | "YES_NO" | "EXISTS" | "CUSTOM_TEXT",
          orderIndex: 1,
          isRequired: true
        }
      ]
    }
  ]
}
```

### Scoring Types

- `SCALE_0_2`: Score 0, 1, or 2 (max score: 2)
- `YES_NO`: Yes or No (max score: 1)
- `EXISTS`: Exists or Not Exists (max score: 1)
- `CUSTOM_TEXT`: Free text, not scored (max score: 0)

### Scoring Rules

```typescript
{
  rules: [
    {
      minPercentage: 90,
      maxPercentage: 100,
      categoryName: "Sangat Baik",
      categoryColor: "#10b981",
      orderIndex: 1
    }
  ]
}
```

## Multi-Tenant Considerations

The seeder uses the default database connection from `.env`. For multi-tenant setups:

1. Ensure you're connected to the correct tenant database
2. Each tenant should have its own academic year
3. Templates are tenant-specific
4. Run the seeder for each tenant database separately

## Testing

To test the seeder without affecting production:

1. Use a separate test database
2. Update `.env` to point to test database
3. Run migrations on test database
4. Run seeders
5. Verify data in database

```bash
# Example
DB_NAME=sevira_lms_test npm run seed:supervision-templates
```
