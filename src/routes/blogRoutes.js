const express = require('express');
const router = express.Router();
const {AutoBlogSave,AutoBlogEdit,blogDelete,getBlogs} = require('../controllers/blogController');

router.post('/autoBlogSave', AutoBlogSave);
router.post('/autoBlogEdit', AutoBlogEdit);
router.post('/delete', blogDelete);
router.get('/', getBlogs);

module.exports = router;
