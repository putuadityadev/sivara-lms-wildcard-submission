export const defaultPrincipalStats = {
  totalTeachers: 0,
  presentTeachers: 0,
  permitTeachers: 0,
  todaySessions: 0,
  activeSessions: 0,
  supervisionTarget: 0,
  completedSupervision: 0,
  inProgressSupervision: 0,
  rppComplianceRate: 0,
  rppVerifiedCount: 0
};

const toNumber = (value, fallback = 0) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
};

export function normalizePrincipalStats(stats = {}) {
  const source = stats || {};

  return {
    totalTeachers: toNumber(source.totalTeachers, defaultPrincipalStats.totalTeachers),
    presentTeachers: toNumber(source.presentTeachers, defaultPrincipalStats.presentTeachers),
    permitTeachers: toNumber(source.permitTeachers, defaultPrincipalStats.permitTeachers),
    todaySessions: toNumber(source.todaySessions, defaultPrincipalStats.todaySessions),
    activeSessions: toNumber(source.activeSessions, defaultPrincipalStats.activeSessions),
    supervisionTarget: toNumber(source.supervisionTarget, defaultPrincipalStats.supervisionTarget),
    completedSupervision: toNumber(source.completedSupervision, defaultPrincipalStats.completedSupervision),
    inProgressSupervision: toNumber(source.inProgressSupervision, defaultPrincipalStats.inProgressSupervision),
    rppComplianceRate: toNumber(source.rppComplianceRate, defaultPrincipalStats.rppComplianceRate),
    rppVerifiedCount: toNumber(source.rppVerifiedCount, defaultPrincipalStats.rppVerifiedCount),
    activeAcademicYear: source.activeAcademicYear || null
  };
}
