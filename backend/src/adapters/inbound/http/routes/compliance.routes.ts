import { Router } from 'express';
import ComplianceController from '../controllers/ComplianceController';

/**
 * Compliance Routes
 * 
 * Base path: /api/compliance
 */

const router = Router();

/**
 * GET /api/compliance/cb
 * Calculate Compliance Balance (without auto-banking)
 */
router.get('/cb', (req, res, next) => {
  ComplianceController.calculateCB(req, res, next);
});

/**
 * POST /api/compliance/calculate-and-bank
 * Calculate CB and automatically bank surplus
 */
router.post('/calculate-and-bank', (req, res, next) => {
  ComplianceController.calculateAndBankSurplus(req, res, next);
});

/**
 * GET /api/compliance/saved-cb
 * Get saved Compliance Balance from database
 */
router.get('/saved-cb', (req, res, next) => {
  ComplianceController.getSavedComplianceBalance(req, res, next);
});

/**
 * GET /api/compliance/adjusted-cb
 * Get Adjusted CB (CB + banking credits)
 */
router.get('/adjusted-cb', (req, res, next) => {
  ComplianceController.getAdjustedCB(req, res, next);
});

export default router;