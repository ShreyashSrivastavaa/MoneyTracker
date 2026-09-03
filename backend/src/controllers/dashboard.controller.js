const prisma = require('../config/db');

// @desc    Get dashboard summary statistics
// @route   GET /api/dashboard
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Aggregations for Total Received and Total Paid
    const totals = await prisma.transaction.groupBy({
      by: ['type'],
      where: { userId },
      _sum: {
        amount: true
      },
      _count: {
        id: true
      }
    });

    let totalReceived = 0;
    let totalPaid = 0;
    let countReceived = 0;
    let countPaid = 0;

    totals.forEach(item => {
      if (item.type === 'RECEIVED') {
        totalReceived = item._sum.amount || 0;
        countReceived = item._count.id || 0;
      } else if (item.type === 'PAID') {
        totalPaid = item._sum.amount || 0;
        countPaid = item._count.id || 0;
      }
    });

    const netBalance = totalReceived - totalPaid;
    const totalTransactions = countReceived + countPaid;

    // 2. Category-wise breakdown
    const categoryStats = await prisma.transaction.groupBy({
      by: ['category', 'type'],
      where: { userId },
      _sum: {
        amount: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _sum: {
          amount: 'desc'
        }
      }
    });

    // 3. Recent 6 transactions
    const recentTransactions = await prisma.transaction.findMany({
      where: { userId },
      take: 6,
      orderBy: {
        date: 'desc'
      }
    });

    // 4. Monthly/Daily trends for the last 6 months
    const allUserTransactions = await prisma.transaction.findMany({
      where: { userId },
      select: {
        amount: true,
        type: true,
        date: true
      },
      orderBy: {
        date: 'asc'
      }
    });

    // Aggregate by Month (e.g. "Jan 2026", "Feb 2026")
    const monthlyMap = {};
    allUserTransactions.forEach(tx => {
      const d = new Date(tx.date);
      const monthYear = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyMap[monthYear]) {
        monthlyMap[monthYear] = { month: monthYear, received: 0, paid: 0, net: 0 };
      }
      if (tx.type === 'RECEIVED') {
        monthlyMap[monthYear].received += tx.amount;
      } else {
        monthlyMap[monthYear].paid += tx.amount;
      }
      monthlyMap[monthYear].net = monthlyMap[monthYear].received - monthlyMap[monthYear].paid;
    });

    const monthlyTrends = Object.values(monthlyMap).slice(-6); // last 6 months

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalReceived: parseFloat(totalReceived.toFixed(2)),
          totalPaid: parseFloat(totalPaid.toFixed(2)),
          netBalance: parseFloat(netBalance.toFixed(2)),
          countReceived,
          countPaid,
          totalTransactions,
          currency: req.user.currency || 'INR'
        },
        categoryStats,
        monthlyTrends,
        recentTransactions
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard metrics.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getDashboardStats
};
