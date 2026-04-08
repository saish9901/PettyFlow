/**
 * Payroll Calculation Service
 *
 * Handles:
 *  - Salary cycle determination (salaryDay-based period)
 *  - Working days calculation (Mon–Sat, Sunday off)
 *  - Pro-ration for mid-cycle joiners
 *  - Company-level deductions (tax, PF, professional tax, others)
 *  - Attendance-based deductions and overtime
 */

/**
 * Get the salary cycle date range for a given label month and salary day.
 *
 * Example: month = "2024-06", salaryDay = 2
 *   → cycleStart = 2024-06-02 (2nd of June)
 *   → cycleEnd   = 2024-07-01 (1st of July, i.e. salaryDay - 1 of next month)
 *
 * Special case: salaryDay = 1
 *   → cycleStart = 2024-06-01, cycleEnd = 2024-06-30 (normal calendar month)
 *
 * @param {string} month     - "YYYY-MM"
 * @param {number} salaryDay - 1–31
 * @returns {{ cycleStart: Date, cycleEnd: Date }}
 */
function getSalaryCycle(month, salaryDay) {
  const [year, mon] = month.split('-').map(Number);

  if (salaryDay <= 1) {
    // Simple calendar month
    const cycleStart = new Date(year, mon - 1, 1);
    const cycleEnd   = new Date(year, mon, 0, 23, 59, 59); // last day of month
    return { cycleStart, cycleEnd };
  }

  // Salary cycle starts on salaryDay of THIS month,
  // ends on (salaryDay - 1) of NEXT month.
  const daysInMonth     = new Date(year, mon, 0).getDate();
  const daysInNextMonth = new Date(year, mon + 1, 0).getDate();

  const startDay = Math.min(salaryDay, daysInMonth);
  const endDay   = Math.min(salaryDay - 1, daysInNextMonth);

  const cycleStart = new Date(year, mon - 1, startDay, 0, 0, 0);
  const cycleEnd   = new Date(year, mon, endDay, 23, 59, 59);

  return { cycleStart, cycleEnd };
}

/**
 * Count Mon–Sat working days within a date range.
 * Sundays are off by default.
 *
 * @param {Date} start
 * @param {Date} end
 * @returns {number}
 */
function countWorkingDaysInRange(start, end) {
  let count = 0;
  const cur = new Date(start);
  cur.setHours(0, 0, 0, 0);
  const endDay = new Date(end);
  endDay.setHours(23, 59, 59, 999);

  while (cur <= endDay) {
    if (cur.getDay() !== 0) count++; // 0 = Sunday
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

/**
 * Calculate payroll for a single employee.
 *
 * @param {Object}      employee          - Employee document
 * @param {Array}       attendanceRecords - All attendance docs (pre-filtered for cycle)
 * @param {Object|null} overtimeRecord    - Overtime doc for the month (or null)
 * @param {Array}       adjustmentRecords - Bonus/deduction docs for the month
 * @param {string}      month             - "YYYY-MM" label
 * @param {Object}      settings          - CompanySettings document (or defaults)
 * @returns {Object}    Full payroll breakdown
 */
function calculateEmployeePayroll(
  employee,
  attendanceRecords,
  overtimeRecord,
  adjustmentRecords,
  month,
  settings = {}
) {
  const {
    salaryDay          = 1,
    workingDaysPerMonth = 26,
    workingHoursPerDay  = 8,
    taxPercentage       = 0,
    pfPercentage        = 0,
    professionalTax     = 0,
    otherDeductions     = [],
  } = settings;

  // 1. Determine salary cycle
  const { cycleStart, cycleEnd } = getSalaryCycle(month, salaryDay);

  // 2. Determine working days in this cycle
  //    Use Mon–Sat counting for the cycle range
  const cycleWorkDays = countWorkingDaysInRange(cycleStart, cycleEnd);
  // Prefer the company-configured value if it's set (non-zero & non-default 26)
  // but fall back to dynamic calculation. We allow admin to override.
  const workingDays = workingDaysPerMonth > 0 ? workingDaysPerMonth : cycleWorkDays;

  // 3. Pro-ration for new joiners
  const joiningDate = employee.joiningDate ? new Date(employee.joiningDate) : null;
  let effectiveStart = new Date(cycleStart);
  let isProRated     = false;
  let proRatedDays   = workingDays;

  if (joiningDate && joiningDate > cycleStart) {
    if (joiningDate > cycleEnd) {
      // Joined after cycle ended — zero payout
      return buildZeroPayroll(employee, month, cycleStart, cycleEnd, workingDays, 'Joined after cycle ended');
    }
    effectiveStart = joiningDate;
    isProRated     = true;
    proRatedDays   = countWorkingDaysInRange(effectiveStart, cycleEnd);
  }

  // 4. Filter attendance to effective range
  const relevantAtt = attendanceRecords.filter(r => {
    const d = new Date(r.date);
    return d >= effectiveStart && d <= cycleEnd;
  });

  // 5. Count attendance statuses
  let presentDays    = 0;
  let paidLeaveDays  = 0;
  let halfDays       = 0;
  let absentDays     = 0;

  for (const rec of relevantAtt) {
    switch (rec.status) {
      case 'present':    presentDays++;   break;
      case 'paid_leave': paidLeaveDays++; break;
      case 'half_day':   halfDays++;      break;
      case 'absent':     absentDays++;    break;
    }
  }

  // 6. Base salary (monthly or daily employee)
  let fullMonthSalary = employee.salary;
  let perDaySalary;

  if (employee.salaryType === 'daily') {
    perDaySalary    = employee.salary;
    fullMonthSalary = employee.salary * workingDays;
  } else {
    perDaySalary = fullMonthSalary / workingDays;
  }

  // Pro-rated base salary
  const baseSalary = isProRated
    ? Math.round((fullMonthSalary * proRatedDays / workingDays) * 100) / 100
    : fullMonthSalary;

  // 7. Unpaid leave deduction
  const hasAttendanceData    = relevantAtt.length > 0;
  const unpaidAbsences       = hasAttendanceData ? absentDays : 0;
  const halfDayDeduction     = hasAttendanceData ? halfDays * 0.5 * perDaySalary : 0;
  const unpaidLeaveDeduction = Math.round(
    (unpaidAbsences * perDaySalary + halfDayDeduction) * 100
  ) / 100;

  // 8. Overtime
  let overtimePay  = 0;
  let overtimeHours = 0;
  if (overtimeRecord && overtimeRecord.hours > 0) {
    overtimeHours = overtimeRecord.hours;
    const hourlyRate = overtimeRecord.ratePerHour
      ? overtimeRecord.ratePerHour
      : fullMonthSalary / (workingDays * workingHoursPerDay);
    overtimePay = Math.round(overtimeHours * hourlyRate * 100) / 100;
  }

  // 9. Adjustments (bonuses / manual deductions)
  let bonusTotal     = 0;
  let deductionTotal = 0;
  const adjustmentDetails = [];

  for (const adj of adjustmentRecords) {
    if (adj.type === 'bonus') {
      bonusTotal += adj.amount;
    } else {
      deductionTotal += adj.amount;
    }
    adjustmentDetails.push({ type: adj.type, label: adj.label, amount: adj.amount });
  }

  // 10. Company-level statutory deductions (applied on effective base salary)
  const taxAmount       = Math.round((baseSalary * taxPercentage) / 100 * 100) / 100;
  const pfAmount        = Math.round((baseSalary * pfPercentage)  / 100 * 100) / 100;
  const profTaxAmount   = Number(professionalTax) || 0;

  let otherDeductTotal = 0;
  const otherDeductDetails = [];
  for (const od of otherDeductions) {
    if (od.amount > 0) {
      otherDeductTotal += od.amount;
      otherDeductDetails.push({ label: od.label, amount: od.amount });
    }
  }
  otherDeductTotal = Math.round(otherDeductTotal * 100) / 100;

  // 11. Final salary
  const finalSalary = Math.max(
    0,
    Math.round(
      (baseSalary
        - unpaidLeaveDeduction
        + overtimePay
        + bonusTotal
        - deductionTotal
        - taxAmount
        - pfAmount
        - profTaxAmount
        - otherDeductTotal) * 100
    ) / 100
  );

  return {
    cycleStart,
    cycleEnd,
    workingDays,
    effectiveDays: isProRated ? proRatedDays : workingDays,
    isProRated,
    proRatedDays: isProRated ? proRatedDays : workingDays,
    presentDays,
    paidLeaveDays,
    halfDays,
    absentDays,
    baseSalary,
    perDaySalary:         Math.round(perDaySalary * 100) / 100,
    unpaidLeaveDeduction,
    overtimeHours,
    overtimePay,
    bonuses:              Math.round(bonusTotal * 100) / 100,
    deductions:           Math.round(deductionTotal * 100) / 100,
    taxAmount,
    pfAmount,
    professionalTax:      profTaxAmount,
    otherDeductTotal,
    otherDeductDetails,
    finalSalary,
    adjustmentDetails,
  };
}

/**
 * Return a zero-pay breakdown (e.g. employee joined after cycle ended).
 */
function buildZeroPayroll(employee, month, cycleStart, cycleEnd, workingDays, note) {
  const perDaySalary = employee.salaryType === 'daily'
    ? employee.salary
    : employee.salary / workingDays;

  return {
    cycleStart, cycleEnd,
    workingDays, effectiveDays: 0,
    isProRated: true, proRatedDays: 0,
    presentDays: 0, paidLeaveDays: 0, halfDays: 0, absentDays: 0,
    baseSalary: 0,
    perDaySalary: Math.round(perDaySalary * 100) / 100,
    unpaidLeaveDeduction: 0,
    overtimeHours: 0, overtimePay: 0,
    bonuses: 0, deductions: 0,
    taxAmount: 0, pfAmount: 0, professionalTax: 0,
    otherDeductTotal: 0, otherDeductDetails: [],
    finalSalary: 0, adjustmentDetails: [],
    note,
  };
}

module.exports = { calculateEmployeePayroll, getSalaryCycle, countWorkingDaysInRange };
