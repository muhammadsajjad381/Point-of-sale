const reportController = {
    async getSummary(req, res, next) {
        try {
            res.json({
                success: true,
                data: {
                    period: "July 2026",
                    totalRevenue: 15450.00,
                    totalExpenses: 6200.00,
                    netProfit: 9250.00,
                    topSellingItems: [
                        { name: "Wireless Mouse", units: 140, revenue: 3500.00 },
                        { name: "USB-C Adapter", units: 95, revenue: 1900.00 }
                    ]
                }
            });
        } catch (err) {
            next(err);
        }
    },

    async getAccounting(req, res, next) {
        try {
            res.json({
                success: true,
                data: {
                    cashInHand: 4200.00,
                    accountsReceivable: 1100.00,
                    accountsPayable: 850.00,
                    entries: [
                        { id: 1, date: "2026-07-30", type: "Credit", account: "Sales", amount: 450.00 },
                        { id: 2, date: "2026-07-30", type: "Debit", account: "Supplier Payout", amount: 200.00 }
                    ]
                }
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = reportController;
