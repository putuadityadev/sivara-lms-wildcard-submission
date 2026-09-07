import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

export const PRINCIPAL_ID = '968793a5-d3a1-4a2a-b1f7-54cc42a45a7b';
export const ADMIN_ID = '4c9fb2ca-4ee4-4d30-854a-d911d771f929';

export async function seedPrincipalAndAdmin(ds: DataSource) {
  const hashedPrincipalPwd = await bcrypt.hash('Principal123!', 10);
  const hashedAdminPwd = await bcrypt.hash('Admin123!', 10);

  // 1. Principal
  const existingPr = await ds.query('SELECT id FROM users WHERE id = $1 OR email = $2', [
    PRINCIPAL_ID,
    'imadesuartana@sivara.id',
  ]);
  if (existingPr.length === 0) {
    await ds.query(
      `INSERT INTO users (id, full_name, email, password, role, id_number, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'PRINCIPAL', $5, true, NOW(), NOW())`,
      [
        PRINCIPAL_ID,
        'I Made Suartana, S.Pd., M.Pd.',
        'imadesuartana@sivara.id',
        hashedPrincipalPwd,
        '198507152010011005',
      ],
    );
  } else {
    await ds.query(
      `UPDATE users 
       SET full_name = $1, password = $2, role = 'PRINCIPAL', id_number = $3, is_active = true, updated_at = NOW() 
       WHERE id = $4`,
      [
        'I Made Suartana, S.Pd., M.Pd.',
        hashedPrincipalPwd,
        '198507152010011005',
        existingPr[0].id,
      ],
    );
  }

  // 2. Admin
  const existingAdmin = await ds.query('SELECT id FROM users WHERE id = $1 OR email = $2', [
    ADMIN_ID,
    'admin@spensixkita.sch.id',
  ]);
  if (existingAdmin.length === 0) {
    await ds.query(
      `INSERT INTO users (id, full_name, email, password, role, id_number, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'ADMIN', $5, true, NOW(), NOW())`,
      [
        ADMIN_ID,
        'Admin Spensixkita',
        'admin@spensixkita.sch.id',
        hashedAdminPwd,
        '198001012005011001',
      ],
    );
  } else {
    await ds.query(
      `UPDATE users 
       SET full_name = $1, password = $2, role = 'ADMIN', id_number = $3, is_active = true, updated_at = NOW() 
       WHERE id = $4`,
      [
        'Admin Spensixkita',
        hashedAdminPwd,
        '198001012005011001',
        existingAdmin[0].id,
      ],
    );
  }
}
