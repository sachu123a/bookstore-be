const JWT = require ('jsonwebtoken')

const JWTMiddleware=async(req,res,next)=>{

    
    //split the token
  try {
      let token = req.headers.authorization.split(' ')[1]

      if(token){
        let decoded = JWT.verify(token,process.env.jwtSecret)
        console.log(decoded)
        if(decoded.userType==='admin'){
               req.userEmail = decoded.email
               next()   
        }else{
             res.status(403).json({message:"only admin can acces this operatiion"})
        }
      }else{
        res.status(401).json({message:"token missing,try again"})
      }
  } catch (error) {
    console.log(error)
     res.status(500).json({ message: " Something went wrong while validatinng data" });
  }
   

}

module.exports=JWTMiddleware
