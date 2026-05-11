const express = require('express');
const router = express.Router();
const {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getFarmerOrders,
    getDeliveryAssignments,
    markOrderReady,
    acceptOrder,
    verifyPickup,
    shipOrder,
    receiveOrder,
    markOutForDelivery,
    verifyDelivery,
    assignOrderToPartner
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, addOrderItems);
router.route('/myorders').get(protect, getMyOrders);
router.route('/farmer').get(protect, getFarmerOrders);
router.route('/delivery/assignments').get(protect, getDeliveryAssignments);

router.route('/:id').get(protect, getOrderById);
router.route('/:id/ready').put(protect, markOrderReady);
router.route('/:id/accept').put(protect, acceptOrder);
router.route('/:id/pickup').put(protect, verifyPickup);
router.route('/:id/ship').put(protect, shipOrder);
router.route('/:id/receive').put(protect, receiveOrder);
router.route('/:id/out').put(protect, markOutForDelivery);
router.route('/:id/deliver').put(protect, verifyDelivery);
router.route('/:id/assign').put(protect, assignOrderToPartner);

module.exports = router;
