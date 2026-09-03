const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  exportTransactionsCSV
} = require('../controllers/transaction.controller');
const { authenticate } = require('../middleware/auth.middleware');

// All transaction routes are protected by JWT authentication
router.use(authenticate);

router.get('/export/csv', exportTransactionsCSV);
router.route('/')
  .post(createTransaction)
  .get(getTransactions);

router.route('/:id')
  .get(getTransactionById)
  .put(updateTransaction)
  .delete(deleteTransaction);

module.exports = router;
