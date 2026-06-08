const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require("../models/User");

const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Setup nodemailer transporter with environment variables
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: "omkarwlka@gmail.com",
    pass: "rnxmnqgognsisilg",
    
  },
  tls: {
    rejectUnauthorized: false, // Disable SSL certificate validation for debugging (ensure to remove in production)
  },
});

const signup = async(req,res)=>{


  try{

      const{fullName, email,specialization,hospitalName,medicalId, yearsOfExperience,password} = req.body;
      const user = await UserModel.findOne({email});
      if(user){
          return res.status(400)
              .json({message:"User is alredy exist,you can login",success:false});
      }
      const usermodel = new UserModel({fullName, email,specialization,hospitalName,medicalId, yearsOfExperience,password});
      usermodel.password = await bcrypt.hash(password,10);
      await usermodel.save();

      res.status(201)
          .json({
              message:"Signup successfully",
              success:true
          })

      

  }
  catch(err){
      res.status(500)
      .json({
          message:"Internal Server Error",
          success:false
      })

  }
}
const login = async(req,res)=>{


  try{

      const{ email,password} = req.body;
      const user = await UserModel.findOne({email});
      const errorMessage ="Auth failed email or password is wrong";
      if(!user){
          return res.status(403)
              .json({message:errorMessage,success:false});
      }
      
      const isPassEqual = await bcrypt.compare(password,user.password);
      if(!isPassEqual){
          return res.status(403)
               .json({message:errorMessage,success:false});

      }
      const jwttoken = jwt.sign(
          {email:user.email,_id:user._id},
          process.env.JWT_SECRET,
          {expiresIn: "24h"}
      )

      res.status(200)
          .json({
              message:"Login successfully",
              success:true,
              jwttoken,
              email,
              fullName:user.fullName,
              specialization:user.specialization,
              hospitalName:user.hospitalName,
              medicalId:user.medicalId,
              yearsOfExperience:user.yearsOfExperience,

          })

      

  }
  catch(err){
      res.status(500)
      .json({
          message:"Internal Server Error",
          success:false
      })

  }
}
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const resetToken = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
    const mailOptions = {
      to: email,
      subject: "Password Reset Request",
      html: `<p>You requested a password reset. Click the link below to reset your password:</p>
             <a href="${resetUrl}">Reset Password</a>
             <p>This link will expire in 1 hour.</p>`,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({
      message: "Password reset link sent to your email.",
      success: true,
    });
  } catch (err) {
    console.error("Error in forgotPassword:", err);
    res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findOne({ email: decoded.email });

    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: "Password reset successfully.", success: true });
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(400).json({ message: "Reset token has expired.", success: false });
    }
    console.error("Error in resetPassword:", err);
    res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

module.exports = {
  signup,
  login,
  forgotPassword,
  resetPassword,
};
