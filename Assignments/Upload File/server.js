import express from 'express';
import multer from 'multer';
const app=express();
app.use(express.static('public'))
const uplaod=multer({dest:'uploads/'});
app.post('/uplaod',uplaod.single('file'),(req,res)=>{
    console.log(req.file);
    res.send("File uploaded!")
})
app.listen(3000,()=>{
    console.log('Server is running at http://localhost:3000');
});