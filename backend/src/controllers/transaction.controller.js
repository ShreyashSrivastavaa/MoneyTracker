const prisma = require('../config/db');

// @desc    Create a new transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
  try {
    const { amount, type, category, description, date } = req.body;
    const userId = req.user.id;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid positive amount is required.'
      });
    }

    if (!type || !['PAID', 'RECEIVED'].includes(type.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: "Transaction type must be either 'PAID' or 'RECEIVED'."
      });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        amount: parseFloat(amount),
        type: type.toUpperCase(),
        category: category?.trim() || 'General',
        description: description?.trim() || null,
        date: date ? new Date(date) : new Date()
      }
    });

    return res.status(201).json({
      success: true,
      message: `${transaction.type === 'RECEIVED' ? 'Payment received' : 'Payment paid'} recorded successfully!`,
      data: { transaction }
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create transaction.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all transactions with optional filters & pagination
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      search,
      type,
      category,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    // Build Prisma where conditions
    const where = { userId };

    if (type && ['PAID', 'RECEIVED'].includes(type.toUpperCase())) {
      where.type = type.toUpperCase();
    }

    if (category && category !== 'All') {
      where.category = category;
    }

    if (search && search.trim() !== '') {
      where.OR = [
        { description: { contains: search.trim(), mode: 'insensitive' } },
        { category: { contains: search.trim(), mode: 'insensitive' } }
      ];
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const [transactions, totalCount] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: {
          [sortBy]: sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc'
        }
      }),
      prisma.transaction.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum) || 1
        }
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const transaction = await prisma.transaction.findFirst({
      where: { id, userId }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: { transaction }
    });
  } catch (error) {
    console.error('Get transaction by id error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction.'
    });
  }
};

// @desc    Update a transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { amount, type, category, description, date } = req.body;

    const existing = await prisma.transaction.findFirst({
      where: { id, userId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found or unauthorized.'
      });
    }

    const updateData = {};
    if (amount !== undefined) {
      if (isNaN(amount) || Number(amount) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be a positive number.'
        });
      }
      updateData.amount = parseFloat(amount);
    }

    if (type !== undefined) {
      if (!['PAID', 'RECEIVED'].includes(type.toUpperCase())) {
        return res.status(400).json({
          success: false,
          message: "Type must be 'PAID' or 'RECEIVED'."
        });
      }
      updateData.type = type.toUpperCase();
    }

    if (category !== undefined) {
      updateData.category = category.trim() || 'General';
    }

    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    if (date !== undefined) {
      updateData.date = new Date(date);
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data: updateData
    });

    return res.status(200).json({
      success: true,
      message: 'Transaction updated successfully!',
      data: { transaction: updated }
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update transaction.'
    });
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await prisma.transaction.findFirst({
      where: { id, userId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found or unauthorized.'
      });
    }

    await prisma.transaction.delete({
      where: { id }
    });

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully.'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete transaction.'
    });
  }
};

// @desc    Export transactions as CSV
// @route   GET /api/transactions/export/csv
// @access  Private
const exportTransactionsCSV = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, category, startDate, endDate } = req.query;

    const where = { userId };
    if (type && ['PAID', 'RECEIVED'].includes(type.toUpperCase())) {
      where.type = type.toUpperCase();
    }
    if (category && category !== 'All') {
      where.category = category;
    }
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' }
    });

    // Generate CSV string
    const headers = ['ID', 'Date', 'Type', 'Amount (INR)', 'Category', 'Description'];
    const rows = transactions.map(t => [
      `"${t.id}"`,
      `"${new Date(t.date).toISOString().split('T')[0]}"`,
      `"${t.type}"`,
      t.amount.toFixed(2),
      `"${(t.category || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=khata-transactions-${Date.now()}.csv`);

    return res.status(200).send(csvContent);
  } catch (error) {
    console.error('Export CSV error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to export CSV.'
    });
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  exportTransactionsCSV
};
