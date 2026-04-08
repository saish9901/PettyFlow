const PDFDocument = require('pdfkit');
const Employee = require('../models/Employee');
const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const Overtime = require('../models/Overtime');
const Adjustment = require('../models/Adjustment');
const CompanySettings = require('../models/CompanySettings');
const { calculateEmployeePayroll, getSalaryCycle } = require('../services/payrollService');

// @desc    Generate payroll for all active employees for a month
// @route   POST /api/payroll/generate
const generatePayroll = async (req, res) => {
  try {
    const { month } = req.body; // "YYYY-MM"
    if (!month) {
      return res.status(400).json({ success: false, message: 'Month is required (YYYY-MM)' });
    }

    // Load company settings (or use defaults)
    const settings = await CompanySettings.findOne({ userId: req.user._id }) || {};

    // Determine the salary cycle date range
    const { cycleStart, cycleEnd } = getSalaryCycle(month, settings.salaryDay || 1);

    const employees = await Employee.find({ userId: req.user._id, isActive: true });
    if (!employees.length) {
      return res.status(400).json({ success: false, message: 'No active employees found' });
    }

    const results = [];

    for (const employee of employees) {
      // Fetch attendance within the cycle range (not just the calendar month)
      const [attendanceRecords, overtimeRecord, adjustmentRecords] = await Promise.all([
        Attendance.find({
          employeeId: employee._id,
          userId: req.user._id,
          date: { $gte: cycleStart, $lte: cycleEnd },
        }),
        Overtime.findOne({ employeeId: employee._id, userId: req.user._id, month }),
        Adjustment.find({ employeeId: employee._id, userId: req.user._id, month }),
      ]);

      const breakdown = calculateEmployeePayroll(
        employee,
        attendanceRecords,
        overtimeRecord,
        adjustmentRecords,
        month,
        settings
      );

      // Upsert payroll record
      const payroll = await Payroll.findOneAndUpdate(
        { employeeId: employee._id, userId: req.user._id, month },
        {
          ...breakdown,
          employeeId: employee._id,
          userId: req.user._id,
          month,
          status: 'generated',
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      results.push({
        employee: { _id: employee._id, name: employee.name, role: employee.role },
        payroll,
      });
    }

    res.json({ success: true, month, count: results.length, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get payroll records for a month
// @route   GET /api/payroll/:month
const getPayroll = async (req, res) => {
  try {
    const { month } = req.params;

    const records = await Payroll.find({ userId: req.user._id, month })
      .populate('employeeId', 'name role salary salaryType bankDetails')
      .sort({ createdAt: -1 });

    const total = records.reduce((sum, r) => sum + r.finalSalary, 0);

    res.json({
      success: true,
      month,
      totalPayroll: Math.round(total * 100) / 100,
      count: records.length,
      data: records,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Download payslip as PDF
// @route   GET /api/payroll/:month/:employeeId/payslip
const downloadPayslip = async (req, res) => {
  try {
    const { month, employeeId } = req.params;

    const payroll = await Payroll.findOne({ employeeId, userId: req.user._id, month }).populate(
      'employeeId', 'name role salary salaryType joiningDate bankDetails'
    );

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll not generated for this employee and month' });
    }

    const emp = payroll.employeeId;
    const [year, mon] = month.split('-').map(Number);
    const monthName = new Date(year, mon - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });

    // Cycle period label
    const cycleLabel = payroll.cycleStart && payroll.cycleEnd
      ? `${new Date(payroll.cycleStart).toDateString()} – ${new Date(payroll.cycleEnd).toDateString()}`
      : monthName;

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=payslip-${emp.name.replace(/\s+/g, '_')}-${month}.pdf`);
    doc.pipe(res);

    // Header
    doc.rect(0, 0, doc.page.width, 90).fill('#1a1a2e');
    doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('PettyFlow', 50, 25);
    doc.fontSize(12).font('Helvetica').text('Salary Slip', 50, 55);
    doc.fontSize(10).text(cycleLabel, doc.page.width - 230, 40, { width: 180, align: 'right' });

    doc.fillColor('#000000').moveDown(3);

    // Employee Info
    doc.fontSize(13).font('Helvetica-Bold').text('Employee Details', 50, 105);
    doc.moveTo(50, 122).lineTo(545, 122).strokeColor('#dddddd').stroke();

    const infoY = 130;
    doc.fontSize(10).font('Helvetica');
    doc.text('Name:', 50, infoY).font('Helvetica-Bold').text(emp.name, 150, infoY);
    doc.font('Helvetica').text('Role:', 50, infoY + 18).font('Helvetica-Bold').text(emp.role, 150, infoY + 18);
    doc.font('Helvetica').text('Joining Date:', 50, infoY + 36).font('Helvetica-Bold').text(new Date(emp.joiningDate).toDateString(), 150, infoY + 36);
    doc.font('Helvetica').text('Pay Period:', 320, infoY).font('Helvetica-Bold').text(cycleLabel, 400, infoY, { width: 145 });

    if (payroll.isProRated) {
      doc.font('Helvetica').fillColor('#e67e22').text('★ Pro-rated salary', 320, infoY + 18).fillColor('#000000');
    }

    if (emp.bankDetails?.bankName) {
      const bankRow = infoY + (payroll.isProRated ? 36 : 18);
      doc.font('Helvetica').text('Bank:', 320, bankRow).font('Helvetica-Bold').text(emp.bankDetails.bankName, 400, bankRow);
    }

    // Attendance Summary
    const attY = infoY + 70;
    doc.fontSize(13).font('Helvetica-Bold').text('Attendance Summary', 50, attY);
    doc.moveTo(50, attY + 17).lineTo(545, attY + 17).strokeColor('#dddddd').stroke();

    doc.fontSize(10).font('Helvetica');
    const attData = [
      ['Working Days',  payroll.workingDays],
      ['Days Present',  payroll.presentDays],
      ['Paid Leave',    payroll.paidLeaveDays],
      ['Half Days',     payroll.halfDays],
      ['Absent Days',   payroll.absentDays],
      ...(payroll.isProRated ? [['Pro-rated Days', payroll.proRatedDays]] : []),
    ];
    attData.forEach(([label, val], i) => {
      const col = i < 3 ? 50 : 320;
      const row = i < 3 ? attY + 25 + i * 18 : attY + 25 + (i - 3) * 18;
      doc.text(`${label}:`, col, row).font('Helvetica-Bold').text(String(val), col + 130, row).font('Helvetica');
    });

    // Earnings & Deductions
    const earningsY = attY + 110;
    doc.fontSize(13).font('Helvetica-Bold').text('Earnings', 50, earningsY);
    doc.text('Deductions', 320, earningsY);
    doc.moveTo(50, earningsY + 17).lineTo(545, earningsY + 17).strokeColor('#dddddd').stroke();

    doc.fontSize(10).font('Helvetica');
    let earCol = earningsY + 25;
    let deductCol = earningsY + 25;

    doc.text('Base Salary', 50, earCol).text(`₹${payroll.baseSalary.toLocaleString('en-IN')}`, 200, earCol, { width: 90, align: 'right' });
    earCol += 18;

    if (payroll.overtimePay > 0) {
      doc.text(`Overtime (${payroll.overtimeHours}h)`, 50, earCol).text(`₹${payroll.overtimePay.toLocaleString('en-IN')}`, 200, earCol, { width: 90, align: 'right' });
      earCol += 18;
    }

    payroll.adjustmentDetails.filter(a => a.type === 'bonus').forEach(adj => {
      doc.text(adj.label, 50, earCol).text(`₹${adj.amount.toLocaleString('en-IN')}`, 200, earCol, { width: 90, align: 'right' });
      earCol += 18;
    });

    // Deductions column
    if (payroll.unpaidLeaveDeduction > 0) {
      doc.text('Unpaid Leave', 320, deductCol).text(`₹${payroll.unpaidLeaveDeduction.toLocaleString('en-IN')}`, 475, deductCol, { width: 70, align: 'right' });
      deductCol += 18;
    }
    if (payroll.taxAmount > 0) {
      doc.text('Income Tax', 320, deductCol).text(`₹${payroll.taxAmount.toLocaleString('en-IN')}`, 475, deductCol, { width: 70, align: 'right' });
      deductCol += 18;
    }
    if (payroll.pfAmount > 0) {
      doc.text('Provident Fund', 320, deductCol).text(`₹${payroll.pfAmount.toLocaleString('en-IN')}`, 475, deductCol, { width: 70, align: 'right' });
      deductCol += 18;
    }
    if (payroll.professionalTax > 0) {
      doc.text('Professional Tax', 320, deductCol).text(`₹${payroll.professionalTax.toLocaleString('en-IN')}`, 475, deductCol, { width: 70, align: 'right' });
      deductCol += 18;
    }
    (payroll.otherDeductDetails || []).forEach(od => {
      doc.text(od.label, 320, deductCol).text(`₹${od.amount.toLocaleString('en-IN')}`, 475, deductCol, { width: 70, align: 'right' });
      deductCol += 18;
    });
    payroll.adjustmentDetails.filter(a => a.type === 'deduction').forEach(adj => {
      doc.text(adj.label, 320, deductCol).text(`₹${adj.amount.toLocaleString('en-IN')}`, 475, deductCol, { width: 70, align: 'right' });
      deductCol += 18;
    });

    // Net Pay
    const netY = Math.max(earCol, deductCol) + 20;
    doc.rect(50, netY, 495, 40).fill('#1a1a2e');
    doc.fillColor('#ffffff').fontSize(14).font('Helvetica-Bold')
      .text('NET PAY', 70, netY + 12)
      .text(`₹${payroll.finalSalary.toLocaleString('en-IN')}`, 70, netY + 12, { width: 455, align: 'right' });

    doc.fillColor('#888888').fontSize(8).font('Helvetica')
      .text(`Generated on ${new Date().toDateString()} · PettyFlow Payroll System`, 50, netY + 55, { width: 495, align: 'center' });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { generatePayroll, getPayroll, downloadPayslip };
