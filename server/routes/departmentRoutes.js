const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const protect = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');

// Sab departments — public
router.get('/', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json(departments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Department add karo — admin only
router.post('/', protect, role('admin'), async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;