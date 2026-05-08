const Subscription = require('../models/Subscription');
const Plan         = require('../models/Plan');
const Company      = require('../models/Company');
const { sendResponse, sendError } = require('../utils/response');

let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  try { stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); } catch (_) {}
}

const getCurrentSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOne({ companyId: req.companyId })
      .populate('planId').sort({ createdAt: -1 }).lean();
    sendResponse(res, 200, true, 'Subscription fetched', sub);
  } catch (err) { sendError(res, 500, err.message); }
};

const createCheckoutSession = async (req, res) => {
  try {
    const { planId } = req.body;
    if (!planId) return sendError(res, 400, 'planId is required');
    const plan = await Plan.findById(planId);
    if (!plan) return sendError(res, 404, 'Plan not found');

    if (stripe && plan.stripePriceId) {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [{ price: plan.stripePriceId, quantity: 1 }],
        success_url: `${process.env.CLIENT_URL}/settings?success=true`,
        cancel_url:  `${process.env.CLIENT_URL}/settings?cancelled=true`,
        metadata: { companyId: req.companyId.toString(), planId: planId.toString() },
      });
      return sendResponse(res, 200, true, 'Checkout session created', { url: session.url });
    }

    // Demo mode — activate plan directly (no Stripe)
    const sub = await Subscription.findOneAndUpdate(
      { companyId: req.companyId },
      {
        planId,
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        amount: plan.price,
      },
      { upsert: true, new: true }
    ).populate('planId');
    await Company.findByIdAndUpdate(req.companyId, { planId });
    sendResponse(res, 200, true, 'Plan activated (demo mode)', sub);
  } catch (err) { sendError(res, 500, err.message); }
};

const stripeWebhook = async (req, res) => {
  if (!stripe) return res.json({ received: true });
  try {
    const sig   = req.headers['stripe-signature'];
    const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const { companyId, planId } = session.metadata;
      const plan = await Plan.findById(planId);
      if (plan) {
        await Subscription.findOneAndUpdate(
          { companyId },
          { planId, status: 'active', startDate: new Date(), endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), amount: plan.price, stripeSubscriptionId: session.subscription },
          { upsert: true, new: true }
        );
        await Company.findByIdAndUpdate(companyId, { planId });
      }
    }
    res.json({ received: true });
  } catch (err) { res.status(400).send(`Webhook Error: ${err.message}`); }
};

module.exports = { getCurrentSubscription, createCheckoutSession, stripeWebhook };
