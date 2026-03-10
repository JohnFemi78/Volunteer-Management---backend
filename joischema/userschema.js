const Joi = require("joi");
const joiPwd = require("joi-password-complexity");

//user schema
const userSchema = Joi.object({
    email:Joi.string().email().required(),
    password:Joi.string().min(8).max(30).required(),
      // firstName
     firstName: Joi.string().min(3).max(100),
     lastName: Joi.string().min(3).max(100),
     phone: Joi.string().min(11).max(12),
     
    
   
});

const complexityOptions = {
  min: 5,
  max: 30,
  lowerCase: 1,
  upperCase: 1,
  numeric: 1,
  symbol: 1,
  requirementCount: 4,
};

module.exports.userVal = userSchema;
module.exports.passwordVal = joiPwd(complexityOptions);