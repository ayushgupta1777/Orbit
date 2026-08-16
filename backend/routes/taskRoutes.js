const express = require('express');
const { check } = require('express-validator');
const validate = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask
} = require('../controllers/taskController');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(getTasks)
    .post(
        [
            check('title', 'Title is required').not().isEmpty(),
            check('description', 'Description is required').not().isEmpty()
        ],
        validate,
        createTask
    );

router
    .route('/:id')
    .get(getTask)
    .put(
        [
            check('title', 'Title is required').optional().not().isEmpty(),
            check('description', 'Description is required').optional().not().isEmpty()
        ],
        validate,
        updateTask
    )
    .delete(deleteTask);

module.exports = router;
