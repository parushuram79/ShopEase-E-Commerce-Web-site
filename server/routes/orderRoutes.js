const express = require('express');
const router = express.Router();
const {
  checkout,
  getMyOrders,
  getOrder,
  getAllOrders,
  changeOrderStatus
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/checkout', checkout);
router.get('/my-orders', getMyOrders);
router.get('/', adminOnly, getAllOrders);
router.get('/:id', getOrder);
router.put('/:id/status', adminOnly, changeOrderStatus);

module.exports = router;
