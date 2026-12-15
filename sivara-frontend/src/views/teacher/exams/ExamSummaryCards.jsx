// ==============================|| EXAMS SUMMARY METRIC SEGMENT BAR ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';

// project imports
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  ExamIllustration,
  ActiveExamIllustration,
  GradeIllustration,
  PassRateIllustration
} from 'ui-component/illustrations/MetricIllustrations';

export default function ExamSummaryCards({ exams = [] }) {
  const theme = useTheme();
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const totalExams = exams.length;
  const activeExams = exams.filter((e) => e.status === 'active').length;
  const completedExams = exams.filter((e) => e.status === 'completed');

  const avgScore = completedExams.length > 0
    ? (
        completedExams.reduce((acc, e) => acc + (e.avgScore || 0), 0) / completedExams.length
      ).toFixed(1)
    : 0;

  const totalPassed = completedExams.reduce((acc, e) => acc + (e.passedCount || 0), 0);
  const totalSubmissions = completedExams.reduce((acc, e) => acc + (e.submittedCount || 0), 0);
  const passRate = totalSubmissions > 0 ? Math.round((totalPassed / totalSubmissions) * 100) : 100;

  const metrics = [
    {
      title: 'Total Evaluasi Ujian',
      val: `${totalExams} Ujian`,
      illustration: <ExamIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Ujian Berlangsung',
      val: `${activeExams} Aktif`,
      illustration: <ActiveExamIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rerata Nilai Ujian',
      val: Number(avgScore) > 0 ? `${avgScore} / 100` : '-',
      illustration: <GradeIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Tingkat Ketuntasan (KKM)',
      val: totalSubmissions > 0 ? `${passRate}%` : '100%',
      illustration: <PassRateIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  return <MetricSegmentBar metrics={metrics} />;
}

ExamSummaryCards.propTypes = {
  exams: PropTypes.array
};
