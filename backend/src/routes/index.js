const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const patientRoutes = require('./patientRoutes');
const doctorRoutes = require('./doctorRoutes');
const emergencyRoutes = require('./emergencyRoutes');
const bedRoutes = require('./bedRoutes');
const theatreRoutes = require('./theatreRoutes');
const surgeryRoutes = require('./surgeryRoutes');
const equipmentRoutes = require('./equipmentRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/patients', patientRoutes);
router.use('/doctors', doctorRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/beds', bedRoutes);
router.use('/theatres', theatreRoutes);
router.use('/surgeries', surgeryRoutes);
router.use('/equipment', equipmentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
