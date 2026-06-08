const Joi = require('joi');

const signupvalidation = (req,res,next)=>{
    const schema = Joi.object({
        fullName: Joi.string().required(),
        email: Joi.string().email().required(),
        specialization: Joi.string().required(),
        hospitalName: Joi.string().required(),
        medicalId: Joi.string().required(),
        yearsOfExperience: Joi.number().integer().min(1).max(100).required(),
        password: Joi.string().required().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    });
    const {error} = schema.validate(req.body);
    if(error){
        return res.status(400)
            .json({message:"Bad request",error})
    }
    next();
}
const loginValidation =(req,res,next) =>{
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    });
    const {error} = schema.validate(req.body);
    if(error){
        return res.status(400)
           .json({message:"Wrong Password Or Email",error})
    }
    next();
}
module.exports = {
    signupvalidation,
    loginValidation
}