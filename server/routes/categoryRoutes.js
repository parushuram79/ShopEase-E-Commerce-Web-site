const express = require('express');
const router = express.Router();
const { getCategories, addCategory, editCategory, removeCategory } = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getCategories);
router.post('/', protect, adminOnly, addCategory);
router.put('/:id', protect, adminOnly, editCategory);
router.delete('/:id', protect, adminOnly, removeCategory);

module.exports = router;
