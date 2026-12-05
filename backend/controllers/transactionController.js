const Transaction = require("../models/Transaction");
const mongoose = require("mongoose");

// ==================================
// 1. CREATE TRANSACTION
// POST /api/transactions
// ==================================

const createTransaction = async (req, res) => {
  try {
    const { type, amount, category, note, date } = req.body;

    // Validate required fields
    if (!type || amount === undefined || !category) {
      return res.status(400).json({
        message: "Type, amount and category are required",
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        message: "Type must be income or expense",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero",
      });
    }

    if (date && Number.isNaN(Date.parse(date))) {
      return res.status(400).json({
        message: "Invalid transaction date",
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      type,
      amount: Number(amount),
      category,
      note,
      date: date || Date.now(),

      // Automatically get owner from JWT middleware
      user: req.user._id,
    });

    res.status(201).json({
      message: "Transaction created successfully",
      transaction,
    });

  } catch (error) {
    console.error("Create transaction error:", error);

    res.status(500).json({
      message: "Server error while creating transaction",
    });
  }
};


// ==================================
// 2. GET ALL TRANSACTIONS
// GET /api/transactions
// ==================================

const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate } = req.query;

    // Always restrict results to authenticated user
    const filter = {
      user: req.user._id,
    };

    if (type) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({
          message: "Invalid transaction type",
        });
      }

      filter.type = type;
    }

    if (category) {
      filter.category = category;
    }

    if (startDate || endDate) {
      const dateFilter = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            message: "Invalid start date",
          });
        }

        start.setHours(0, 0, 0, 0);
        dateFilter.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            message: "Invalid end date",
          });
        }

        end.setHours(23, 59, 59, 999);
        dateFilter.$lte = end;
      }

      if (
        dateFilter.$gte &&
        dateFilter.$lte &&
        dateFilter.$gte > dateFilter.$lte
      ) {
        return res.status(400).json({
          message: "Start date cannot be after end date",
        });
      }

      filter.date = dateFilter;
    }

    const transactions = await Transaction.find(filter)
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      count: transactions.length,
      transactions,
    });

  } catch (error) {
    console.error("Get transactions error:", error);

    res.status(500).json({
      message: "Server error while fetching transactions",
    });
  }
};


// ==================================
// 3. UPDATE TRANSACTION
// PUT /api/transactions/:id
// ==================================

const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const { type, amount, category, note, date } = req.body;

    const allowedFields = [
      "type",
      "amount",
      "category",
      "note",
      "date",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    if (
      updates.type &&
      !["income", "expense"].includes(updates.type)
    ) {
      return res.status(400).json({
        message: "Invalid transaction type",
      });
    }

    if (updates.amount !== undefined) {
      if (
        !Number.isFinite(Number(updates.amount)) ||
        Number(updates.amount) <= 0
      ) {
        return res.status(400).json({
          message: "Amount must be greater than zero",
        });
      }

      updates.amount = Number(updates.amount);
    }

    if (updates.date !== undefined) {
      if (Number.isNaN(Date.parse(updates.date))) {
        return res.status(400).json({
          message: "Invalid transaction date",
        });
      }

      updates.date = new Date(updates.date);
    }

    if (updates.category !== undefined) {
      if (
        typeof updates.category !== "string" ||
        !updates.category.trim()
      ) {
        return res.status(400).json({
          message: "Category cannot be empty",
        });
      }

      updates.category = updates.category.trim();
    }

    if (updates.note !== undefined && typeof updates.note !== "string") {
      return res.status(400).json({
        message: "Note must be a string",
      });
    }

    // Only update transactions belonging to this user
    const transaction = await Transaction.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction updated successfully",
      transaction,
    });

  } catch (error) {
    console.error("Update transaction error:", error);

    res.status(500).json({
      message: "Server error while updating transaction",
    });
  }
};


// ==================================
// 4. DELETE TRANSACTION
// DELETE /api/transactions/:id
// ==================================

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    // Only delete the authenticated user's transaction
    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction deleted successfully",
    });

  } catch (error) {
    console.error("Delete transaction error:", error);

    res.status(500).json({
      message: "Server error while deleting transaction",
    });
  }
};


// Export all functions

module.exports = {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
};