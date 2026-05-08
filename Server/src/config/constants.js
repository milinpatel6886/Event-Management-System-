module.exports = {
  ROLES: {
    SUPER_ADMIN: 'SUPER_ADMIN',
    COMPANY_OWNER: 'COMPANY_OWNER',
    EVENT_MANAGER: 'EVENT_MANAGER',
    SALES_MANAGER: 'SALES_MANAGER',
    ACCOUNTANT: 'ACCOUNTANT',
    STAFF: 'STAFF',
  },

  LEAD_STATUS: {
    NEW: 'New',
    CONTACTED: 'Contacted',
    PROPOSAL_SENT: 'Proposal Sent',
    WON: 'Won',
    LOST: 'Lost',
  },

  TASK_STATUS: {
    PENDING: 'Pending',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
  },

  TASK_PRIORITY: {
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
  },

  INVOICE_STATUS: {
    PENDING: 'Pending',
    PAID: 'Paid',
    OVERDUE: 'Overdue',
  },

  COMPANY_STATUS: {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    PENDING: 'pending',
  },

  SUBSCRIPTION_STATUS: {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled',
    TRIAL: 'trial',
  },
};
