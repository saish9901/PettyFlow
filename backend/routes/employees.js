const express = require('express');
const router = express.Router();
const { createEmployee, getEmployees, updateEmployee, deleteEmployee } = require('../controllers/employeeController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').post(createEmployee).get(getEmployees);
router.route('/:id').put(updateEmployee).delete(deleteEmployee);

module.exports = router;
