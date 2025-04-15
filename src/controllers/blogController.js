const db=require('../db');
const jwt = require('jsonwebtoken');
const {getISTDateTime} = require('../utils/timeHelper');

const istTime = getISTDateTime();

const AutoBlogSave=async(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
  
   try{

    if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

    const {title,summary,blog_post,thumbnail_image,status,blog_type,youtube_url} = req.body;

    const [rows] = await db.query('SELECT * FROM blog_posts WHERE youtube_url = ?', [
           youtube_url 
    ]);

   if(rows.length===0){
        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
            await db.query('INSERT INTO blog_posts(user_id,title,summary,blog_post,thumbnail_image,created_at,status,blog_type,youtube_url)values(?,?,?,?,?,?,?,?,?)', [
                user.id,title,summary,blog_post,thumbnail_image,istTime,status,blog_type,youtube_url
            ]);
            res.status(200).json({ message: 'Blog Saved Successfully' });
        })
   }else{
    res.status(409).json({ message: 'A blog post with this YouTube URL already exists' });
   }

}catch(error){
    console.error('Auto blog server error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Server Error while saving auto Blog Posts' });
}

}

const AutoBlogEdit=async(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
  
   try{

    if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

    const {title,summary,blog_post,thumbnail_image,status,blog_id} = req.body;

    const [rows] = await db.query('SELECT * FROM blog_posts WHERE id = ?', [
        blog_id 
    ]);
   
   if(rows.length>0){
        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
            await db.query('UPDATE blog_posts SET title = ?,summary = ?,blog_post = ?,updated_at = ?,status = ? where id = ?', [
                title,summary,blog_post,istTime,status,blog_id
            ]);
            res.status(200).json({ message: 'Blog Edited Successfully' });
        })
   }else{
    res.status(400).json({ message: 'A blog post not exists' });
   }

}catch(error){
    console.error('Auto blog server error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Server Error while Edit auto Blog Posts' });
}
    
}


const blogDelete=async(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
  
   try{

    if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

    const {blog_id} = req.body;

    const [rows] = await db.query('SELECT * FROM blog_posts WHERE id = ?', [
        blog_id 
    ]);
   
   if(rows.length>0){
        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
            await db.query('UPDATE blog_posts SET deleted = ? where id = ?',[
                'Y',blog_id
            ]);
            res.status(200).json({ message: 'Blog Inactive Successfully' });
        })
   }else{
    res.status(400).json({ message: 'A blog post not exists' });
   }

}catch(error){
    console.error('Auto blog server error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Server Error while Inactive Blog Post' });
}
    
}


const getBlogs=(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    try{
        if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
           const[rows]=await db.query("select * from blog_posts where deleted = 'N' and status ='public' ",);
           res.status(200).json({ data: rows});
        })
    }catch(errro){
        console.error('Auto blog server error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Server Error while getting Blog Posts' });
    }

}



// const manualBlogEdit=async(req,res)=>{

//     const authHeader = req.headers.authorization;
//     const token = authHeader && authHeader.split(' ')[1];
  
//    try{

//     if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

//     const {title,summary,thumbnail_image,status,blog_id} = req.body;

//     const [rows] = await db.query('SELECT * FROM blog_posts WHERE id = ?', [
//         blog_id 
//     ]);
   
//     if(rows.length>0){
//         jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
//             if (err) return res.status(403).json({message:'Token invalid'});
//             await db.query('UPDATE blog_posts SET title = ?,summary = ?,blog_post = ?,thumbnail_image = ?,updated_at = ?,status = ? where id = ?', [
//                 title,summary,blog_post,thumbnail_image,istTime,status,blog_id
//             ]);
//             res.status(200).json({ message: 'Blog Edited Successfully' });
//         })
//    }else{
//     res.status(400).json({ message: 'A blog post not exists' });
//    }

// }catch(error){
//     console.error('Auto blog server error:', error.response?.data || error.message);
//     res.status(500).json({ error: 'Server Error while Inactive Blog Post' });
// }
    
// }



module.exports = {AutoBlogSave,AutoBlogEdit,blogDelete,getBlogs}