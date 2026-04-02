/**
 * Payroll Calculation Service
 * Computes final salary for an employee for a given month.
 */

const WORKING_DAYS_PER_MONTH = 26; // Standard working days (excluding Sundays)
const HOURS_PER_DAY = 8;

/**
 * Count working days in a given month (Mon-Sat, excludes Sundays).
 * Falls back to WORKING_DAYS_PER_MONTH if not calculable.
 */
function getWorkingDaysInMonth(year, month) {
  let count = 0;
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const day = new Date(year, month - 1, d).getDay();
    if (day !== 0) count++; // 0 = Sunday
  }
  return count;
}

/**
 * Calculate payroll for a single employee.
 *
 * @param {Object} employee - Employee document
 * @param {Array}  attendanceRecords - Attendance docs for the month
 * @param {Object|null} overtimeRecord - Overtime doc for the month (or null)
 * @param {Array}  adjustmentRecords - Bonus/deduction docs for the month
 * @param {string} month - "YYYY-MM"
 * @returns {Object} payroll breakdown
 */
function calculateEmployeePayroll(employee, attendanceRecords, overtimeRecord, adjustmentRecords, month) {
  const [year, mon] = month.split('-').map(Number);
  const workingDays = getWorkingDaysInMonth(year, mon);

  // Count attendance statuses
  let presentDays = 0;
  let paidLeaveDays = 0;
  let halfDays = 0;
  let absentDays = 0;

  for (const rec of attendanceRecords) {
    switch (rec.status) {
      case 'present':     presentDays++;    break;
      case 'paid_leave':  paidLeaveDays++;  break;
      case 'half_day':    halfDays++;       break;
      case 'absent':      absentDays++;     break;
    }
  }

  // For daily-wage employees, salary is salary * worked days
  let baseSalary = employee.salary;
  let perDaySalary;

  if (employee.salaryType === 'daily') {
    perDaySalary = employee.salary;
    baseSalary = employee.salary * workingDays;
  } else {
    perDaySalary = baseSalary / workingDays;
  }

  // Effective days worked = present + paid_leave + half_day * 0.5
  const effectiveDays = presentDays + paidLeaveDays + halfDays * 0.5;

  // If no attendance data at all, treat as fully paid (no deduction)
  const hasAttendanceData = attendanceRecords.length > 0;
  const unpaidAbsences = hasAttendanceData ? absentDays : 0;

  const unpaidLeaveDeduction = unpaidAbsences * perDaySalary;

  // Overtime pay
  let overtimePay = 0;
  let overtimeHours = 0;
  if (overtimeRecord && overtimeRecord.hours > 0) {
    overtimeHours = overtimeRecord.hours;
    const hourlyRate = overtimeRecord.ratePerHour
      ? overtimeRecord.ratePerHour
      : baseSalary / (workingDays * HOURS_PER_DAY);
    overtimePay = overtimeHours * hourlyRate;
  }

  // Bonuses and deductions from adjustments
  let bonusTotal = 0;
  let deductionTotal = 0;
  const adjustmentDetails = [];

  for (const adj of adjustmentRecords) {
    if (adj.type === 'bonus') {
      bonusTotal += adj.amount;
    } else {
      deductionTotal += adj.amount;
    }
    adjustmentDetails.push({
      type: adj.type,
      label: adj.label,
      amount: adj.amount,
    });
  }

  const finalSalary = Math.max(
    0,
    baseSalary - unpaidLeaveDeduction + overtimePay + bonusTotal - deductionTotal
  );

  return {
    workingDays,
    presentDays,
    paidLeaveDays,
    halfDays,
    absentDays,
    baseSalary: Math.round(baseSalary * 100) / 100,
    perDaySalary: Math.round(perDaySalary * 100) / 100,
    unpaidLeaveDeduction: Math.round(unpaidLeaveDeduction * 100) / 100,
    overtimeHours,
    overtimePay: Math.round(overtimePay * 100) / 100,
    bonuses: Math.round(bonusTotal * 100) / 100,
    deductions: Math.round(deductionTotal * 100) / 100,
    finalSalary: Math.round(finalSalary * 100) / 100,
    adjustmentDetails,
  };
}

module.exports = { calculateEmployeePayroll, getWorkingDaysInMonth };
