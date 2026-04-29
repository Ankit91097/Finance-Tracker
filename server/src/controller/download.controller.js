const { Parser } = require("json2csv");
const Transaction = require("../models/transaction.model.js");
const PDFDocument = require("pdfkit");

// Export CSV
exports.exportCSV = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
    }).populate("category", "name");

    const data = transactions.map((t) => ({
      Date: t.date.toISOString().split("T")[0],
      Type: t.type,
      Category: t.category?.name ?? "N/A",
      Amount: t.amount,
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.header("Content-Type", "text/csv");
    res.attachment("transactions.csv");
    return res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Export PDF
exports.exportPDF = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
    }).populate("category", "name");

    const doc = new PDFDocument();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=transactions.pdf",
    );

    doc.pipe(res);

    doc.fontSize(18).text("Transaction Report", { align: "center" });
    doc.moveDown();

    if (transactions.length === 0) {
      doc.fontSize(12).text("No transactions found.", { align: "center" });
    } else {
      transactions.forEach((t) => {
        doc
          .fontSize(12)
          .text(
            `Date: ${t.date.toDateString()} | Type: ${t.type} | Category: ${
              t.category?.name ?? "N/A"
            } | Amount: ${t.amount}`,
          );
        doc.moveDown();
      });
    }

    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
