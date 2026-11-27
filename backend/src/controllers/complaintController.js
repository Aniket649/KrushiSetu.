const Complaint = require('../models/Complaint');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { sendNotification, broadcastToRole } = require('../services/notificationService');
const { logAudit } = require('../middleware/auditLogger');

/**
 * Submit a new Complaint / Grievance ticket
 */
const createComplaint = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { category, subject, description, orderId, productId, attachments } = req.body;

    if (!category || !subject || !description) {
      return next(new ApiError(400, 'Category, subject, and description are required.'));
    }

    const ticketNumber = `CMP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const complaint = await Complaint.create({
      ticketNumber,
      userId,
      orderId: orderId || null,
      productId: productId || null,
      category,
      subject,
      description,
      attachments: attachments || [],
      status: 'OPEN',
    });

    // Alert Admin
    broadcastToRole('ADMIN', {
      type: 'COMPLAINT',
      title: 'New Grievance Ticket Filed',
      message: `Ticket #${ticketNumber} filed under '${category}' by ${req.user.name}.`,
      link: `/admin/complaints`,
    });

    await logAudit({
      userId,
      userRole: req.user.role,
      action: 'COMPLAINT_FILED',
      entityType: 'Complaint',
      entityId: complaint._id,
      details: { ticketNumber, category, subject },
    });

    res.status(201).json(
      new ApiResponse(201, complaint, 'Grievance ticket created successfully. Our support team is reviewing it.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get complaints created by logged-in user
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const complaints = await Complaint.find({ userId })
      .populate('orderId', 'orderNumber finalAmount')
      .sort({ createdAt: -1 });

    res.status(200).json(new ApiResponse(200, complaints, 'User complaints retrieved.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
};
