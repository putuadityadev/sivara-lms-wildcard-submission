import { sanitizeCsvCell, generateCsv } from './csv.util';

describe('CSV Utilities', () => {
  describe('sanitizeCsvCell', () => {
    it('should return empty string for null and undefined', () => {
      expect(sanitizeCsvCell(null)).toBe('');
      expect(sanitizeCsvCell(undefined)).toBe('');
    });

    it('should preserve regular alphanumeric strings and numbers', () => {
      expect(sanitizeCsvCell('Aditya Pratama')).toBe('Aditya Pratama');
      expect(sanitizeCsvCell(95)).toBe('95');
    });

    it('should neutralize formula injection characters (=, +, -, @)', () => {
      expect(sanitizeCsvCell('=SUM(A1:A10)')).toBe(`'=SUM(A1:A10)`);
      expect(sanitizeCsvCell('+12345')).toBe(`'+12345`);
      expect(sanitizeCsvCell('-cmd|/C calc')).toBe(`'-cmd|/C calc`);
      expect(sanitizeCsvCell('@something')).toBe(`'@something`);
      expect(sanitizeCsvCell('  =1+1')).toBe(`'  =1+1`);
    });

    it('should escape double quotes and wrap in quotes when quotes are present', () => {
      expect(sanitizeCsvCell('Kata "kunci"')).toBe('"Kata ""kunci"""');
    });

    it('should wrap cell in quotes when delimiter is present', () => {
      expect(sanitizeCsvCell('Nilai: 80; Remedial', ';')).toBe(
        '"Nilai: 80; Remedial"',
      );
      expect(sanitizeCsvCell('Nilai: 80, Remedial', ',')).toBe(
        '"Nilai: 80, Remedial"',
      );
    });

    it('should wrap cell in quotes when newlines are present', () => {
      expect(sanitizeCsvCell("Baris 1\nBaris 2")).toBe('"Baris 1\nBaris 2"');
    });
  });

  describe('generateCsv', () => {
    it('should generate valid RFC 4180 CSV with default delimiter (,) and UTF-8 BOM', () => {
      const headers = ['No', 'Nama', 'Skor'];
      const rows = [
        [1, 'Budi Santoso', 85],
        [2, 'Citra = Dewi', 90],
      ];

      const csv = generateCsv(headers, rows);
      expect(csv.startsWith('\uFEFF')).toBe(true);

      const content = csv.slice(1);
      const lines = content.split('\r\n');
      expect(lines[0]).toBe('No,Nama,Skor');
      expect(lines[1]).toBe('1,Budi Santoso,85');
      expect(lines[2]).toBe('2,Citra = Dewi,90');
    });

    it('should handle custom semicolon delimiter', () => {
      const headers = ['A', 'B'];
      const rows = [['1', '2;3']];
      const csv = generateCsv(headers, rows, { delimiter: ';', includeBom: false });
      expect(csv).toBe('A;B\r\n1;"2;3"');
    });
  });
});
