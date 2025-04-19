const db=require('../db');
const jwt = require('jsonwebtoken');
const {getISTDateTime} = require('../utils/timeHelper');
const {getVideoIdFromUrl} =require('../utils/getVideoId');
const {extractAndUploadAudio} =require('../utils/extractanduploadaudio');


const AutoBlogSave=async(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

  
   try{

    if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

    const {title,summary,blog_post,thumbnail_image,status,blog_type,youtube_url,description} = req.body;


    const videoId=getVideoIdFromUrl(youtube_url);

    if (!videoId) {
        return res.status(400).json({ error: 'Invalid YouTube URL' });
    }

    const [rows] = await db.query("SELECT * FROM blog_posts WHERE video_id = ? and deleted='N'", [
           videoId 
    ]);

   if(rows.length===0){
        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
             const istTime = getISTDateTime();
             const [result] = await db.query('INSERT INTO blog_posts(user_id,title,summary,blog_post,thumbnail_image,created_at,status,blog_type,youtube_url,video_id,audio_status,description)values(?,?,?,?,?,?,?,?,?,?,?,?)', [
                user.id,title,summary,blog_post,thumbnail_image,istTime,status,blog_type,youtube_url,videoId,'Processing',description
            ]);
            const blogId = result.insertId;
            const dynamicLink = `http://localhost:3000/api/blog/${blogId}`;

            await db.query(
                `UPDATE blog_posts SET link = ? WHERE id = ?`,
                [dynamicLink, blogId]
              );

        extractAndUploadAudio(youtube_url, blogId);

        const [rows] = await db.query(`select bp.id,bp.user_id,bp.title,bp.summary,bp.blog_post,bp.thumbnail_image,bp.created_at,bp.blog_type,bp.youtube_url,bp.audio_status,bp.audio_url,bp.status,u.name,u.profile,u.youtube_channel_title,u.youtube_channel_profile from blog_posts as bp inner join users as u  on bp.user_id=u.google_id where deleted = 'N' and bp.id = ?`,[
            blogId
           ]);
        
        res.status(200).json({"blogDetails":rows,
                "message": "Blog saved successfully. Audio is being processed in background."
            });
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
            const istTime = getISTDateTime();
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
            const istTime = getISTDateTime();
            await db.query('UPDATE blog_posts SET deleted = ?,updated_at = ? where id = ?',[
                'Y',istTime,blog_id
            ]);
            res.status(200).json({ message: 'Blog Inactive Successfully' });
        })
   }else{
    res.status(400).json({ message: 'A blog post not exists' });
   }

}catch(error){
    console.error('Blog Inactive server error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Server Error while Inactive Blog Post' });
}
    
}

const blogStatus=async(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
  
   try{

    if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

    const {status} = req.body;

    const [rows] = await db.query('SELECT * FROM blog_posts WHERE id = ?', [
        blog_id 
    ]);
   
   if(rows.length>0){
        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
            const istTime = getISTDateTime();
            await db.query('UPDATE blog_posts SET status = ?,updated_at = ? where id = ?',[
                status,istTime,blog_id
            ]);
            res.status(200).json({ message: 'Blog Status Updated  Successfully' });
        })
   }else{
    res.status(400).json({ message: 'A blog post not exists' });
   }

}catch(error){
    console.error('Blog Status server error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Server Error while Status Change Blog Post' });
}
    
}


const getBlogs=(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    try{
        if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
           const[rows]=await db.query("select bp.id,bp.user_id,bp.title,bp.summary,bp.blog_post,bp.thumbnail_image,bp.created_at,bp.blog_type,bp.youtube_url,bp.audio_status,bp.audio_url,bp.link,u.name,u.profile,u.youtube_channel_title,u.youtube_channel_profile from blog_posts as bp inner join users as u  on bp.user_id=u.google_id where deleted = 'N' and status ='public' ",);
           res.status(200).json({ data: rows});
        })
    }catch(errro){
        console.error('Get blogs server error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Server Error while getting Blog Posts' });
    }

}


const getMyProfileBlogs=(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    try{
        if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
           const[rows]=await db.query("select bp.id,bp.user_id,bp.title,bp.summary,bp.blog_post,bp.thumbnail_image,bp.created_at,bp.blog_type,bp.youtube_url,bp.audio_status,bp.audio_url,u.name,u.profile,u.youtube_channel_title,u.youtube_channel_profile from blog_posts as bp inner join users as u  on bp.user_id=u.google_id  where deleted = 'N' and bp.user_id = ?",[
            user.id
           ]);
           res.status(200).json({ data: rows});
        })
    }catch(errro){
        console.error('Profile blogs server error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Server Error while getting My Profle Blogs Posts' });
    }

}

const getMyProfileBlog=(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    const {id} = req.params

    if (!id) return res.sendStatus(401).json({ error: 'Invalid Url must be send blog id' });


    try{
        if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
           const[rows]=await db.query("select bp.id,bp.user_id,bp.title,bp.summary,bp.blog_post,bp.thumbnail_image,bp.created_at,bp.blog_type,bp.youtube_url,bp.audio_status,bp.audio_url,bp.status,u.name,u.profile,u.youtube_channel_title,u.youtube_channel_profile from blog_posts as bp inner join users as u  on bp.user_id=u.google_id where deleted = 'N' and bp.user_id = ? and bp.id = ?",[
            user.id,id
           ]);
           res.status(200).json({ data: rows});
        })
    }catch(errro){
        console.error('Profile blog server error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Server Error while getting My Profle Blog Post' });
    }

}

const getSingleBlog=(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    const {id} = req.params

    if (!id) return res.sendStatus(401).json({ error: 'Invalid Url must be send blog id' });

    try{
        if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
           const[rows]=await db.query("select bp.id,bp.user_id,bp.title,bp.summary,bp.blog_post,bp.thumbnail_image,bp.created_at,bp.blog_type,bp.youtube_url,bp.audio_status,bp.audio_url,bp.status,u.name,u.profile,u.youtube_channel_title,u.youtube_channel_profile from blog_posts as bp inner join users as u  on bp.user_id=u.google_id where deleted = 'N' and bp.id = ?",[
            id
           ]);
           res.status(200).json({ data: rows});
        })
    }catch(errro){
        console.error('Get Single Blog server error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Server Error while getting Blog Post' });
    }

}


const getCreatorBlogs=(req,res)=>{

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    const {id} = req.params

    try{
        if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });

        jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
            if (err) return res.status(403).json({message:'Token invalid'});
           const[rows]=await db.query("select bp.id,bp.user_id,bp.title,bp.summary,bp.blog_post,bp.thumbnail_image,bp.created_at,bp.blog_type,bp.youtube_url,bp.audio_status,bp.audio_url,u.name,u.profile,u.youtube_channel_title,u.youtube_channel_profile from blog_posts as bp inner join users as u  on bp.user_id=u.google_id  where deleted = 'N' and u.google_id = ?",[
            id
           ]);
           res.status(200).json({ data: rows});
        })
    }catch(errro){
        console.error('Creator Blogs server error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Server Error while getting Creator Blogs Posts and Details' });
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



module.exports = {AutoBlogSave,AutoBlogEdit,blogDelete,getBlogs,getMyProfileBlogs,getMyProfileBlog,blogStatus,getSingleBlog,getCreatorBlogs}