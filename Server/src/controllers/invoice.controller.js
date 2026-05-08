const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const PDFDocument = require('pdfkit');
const { sendResponse, sendError } = require('../utils/response');

const generateInvoiceNumber = async (companyId) => {
  const count = await Invoice.countDocuments({ companyId });
  return `INV-${Date.now()}-${count + 1}`;
};

const getInvoices = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { companyId: req.companyId };
    if (status) filter.status = status;
    const total = await Invoice.countDocuments(filter);
    const invoices = await Invoice.find(filter)
      .populate('clientId', 'name email')
      .populate('eventId', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    sendResponse(res, 200, true, 'Invoices fetched', invoices, { total, page: Number(page), limit: Number(limit) });
  } catch (error) { sendError(res, 500, error.message); }
};

const createInvoice = async (req, res) => {
  try {
    const invoiceNumber = await generateInvoiceNumber(req.companyId);
    const invoice = await Invoice.create({ ...req.body, companyId: req.companyId, invoiceNumber });
    sendResponse(res, 201, true, 'Invoice created', invoice);
  } catch (error) { sendError(res, 500, error.message); }
};

const updateInvoice = async (req, res) => {
  try {
    if (req.body.status === 'Paid') req.body.paidAt = new Date();
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId },
      req.body,
      { new: true }
    ).populate('clientId', 'name email');
    if (!invoice) return sendError(res, 404, 'Invoice not found');
    sendResponse(res, 200, true, 'Invoice updated', invoice);
  } catch (error) { sendError(res, 500, error.message); }
};

const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!invoice) return sendError(res, 404, 'Invoice not found');
    sendResponse(res, 200, true, 'Invoice deleted');
  } catch (error) { sendError(res, 500, error.message); }
};

const downloadInvoicePDF = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, companyId: req.companyId })
      .populate('clientId', 'name email phone address')
      .populate('eventId', 'name');

    if (!invoice) return sendError(res, 404, 'Invoice not found');

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);
    doc.pipe(res);

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text('INVOICE', 50, 50);
    doc.fontSize(10).font('Helvetica').text(`Invoice #: ${invoice.invoiceNumber}`, 50, 85);
    doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 50, 100);
    doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 50, 115);
    doc.text(`Status: ${invoice.status}`, 50, 130);

    // Client info
    doc.fontSize(12).font('Helvetica-Bold').text('Bill To:', 50, 170);
    doc.fontSize(10).font('Helvetica').text(invoice.clientId?.name || 'N/A', 50, 188);
    doc.text(invoice.clientId?.email || '', 50, 203);
    doc.text(invoice.clientId?.phone || '', 50, 218);

    // Items table
    let y = 270;
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Description', 50, y);
    doc.text('Qty', 290, y);
    doc.text('Unit Price', 340, y);
    doc.text('Amount', 440, y);
    doc.moveTo(50, y + 15).lineTo(550, y + 15).stroke();
    y += 25;

    doc.font('Helvetica');
    for (const item of invoice.items) {
      doc.text(item.description, 50, y);
      doc.text(String(item.quantity), 290, y);
      doc.text(`$${item.unitPrice.toFixed(2)}`, 340, y);
      doc.text(`$${item.amount.toFixed(2)}`, 440, y);
      y += 20;
    }

    // Totals
    y += 20;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;
    doc.text(`Subtotal: $${invoice.subtotal.toFixed(2)}`, 390, y);
    if (invoice.taxRate > 0) {
      y += 15;
      doc.text(`Tax (${invoice.taxRate}%): $${invoice.taxAmount.toFixed(2)}`, 390, y);
    }
    if (invoice.discount > 0) {
      y += 15;
      doc.text(`Discount: -$${invoice.discount.toFixed(2)}`, 390, y);
    }
    y += 15;
    doc.fontSize(12).font('Helvetica-Bold').text(`Total: $${invoice.amount.toFixed(2)}`, 390, y);

    if (invoice.notes) {
      y += 50;
      doc.fontSize(10).font('Helvetica-Bold').text('Notes:', 50, y);
      doc.font('Helvetica').text(invoice.notes, 50, y + 15);
    }

    doc.end();
  } catch (error) { sendError(res, 500, error.message); }
};

module.exports = { getInvoices, createInvoice, updateInvoice, deleteInvoice, downloadInvoicePDF };
