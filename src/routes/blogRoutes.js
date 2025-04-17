const express = require('express');
const router = express.Router();
const {AutoBlogSave,AutoBlogEdit,blogDelete,getBlogs,getMyProfileBlogs,getMyProfileBlog,blogStatus,getSingleBlog} = require('../controllers/blogController');

router.post('/autoBlogSave', AutoBlogSave);
router.post('/autoBlogEdit', AutoBlogEdit);
router.post('/delete', blogDelete);
router.get('/', getBlogs);
router.get('/myProfileblogs',getMyProfileBlogs);
router.get('/myProfileblog/:id',getMyProfileBlog);
router.post('/status', blogStatus);
router.get('/:id', getSingleBlog);

module.exports = router;
