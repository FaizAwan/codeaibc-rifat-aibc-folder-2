/* ============================================================
   calc.js - all the school math in one place, so it is easy to check.
   ============================================================ */
const Calc = (() => {
  // Fee balance for one challan
  function feeBalance(fee) {
    return Math.max(0, Number(fee.amount) - Number(fee.paid_amount));
  }

  // Status from amount and paid amount
  function feeStatus(fee) {
    if (Number(fee.paid_amount) >= Number(fee.amount)) return 'Paid';
    if (Number(fee.paid_amount) > 0) return 'Partial';
    return 'Unpaid';
  }

  // Attendance %: Present and Late count as attended.
  // Leave days are excluded from the total (they do not count against the student).
  function attendancePercent(records) {
    const counted = records.filter(r => r.status !== 'Leave');
    if (counted.length === 0) return 0;
    const attended = counted.filter(r => r.status === 'Present' || r.status === 'Late').length;
    return Math.round((attended / counted.length) * 1000) / 10; // one decimal place
  }

  // Result percentage for one exam mark
  function resultPercent(obtained, total) {
    if (!total) return 0;
    return Math.round((Number(obtained) / Number(total)) * 1000) / 10;
  }

  // Grade from a percentage
  function grade(percent) {
    if (percent >= 90) return 'A+';
    if (percent >= 80) return 'A';
    if (percent >= 70) return 'B';
    if (percent >= 60) return 'C';
    if (percent >= 50) return 'D';
    return 'F';
  }

  // Pass if marks are at least the passing marks
  function isPass(obtained, passing) {
    return Number(obtained) >= Number(passing);
  }

  return { feeBalance, feeStatus, attendancePercent, resultPercent, grade, isPass };
})();