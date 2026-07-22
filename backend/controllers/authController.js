const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendOTPEmail = require('../config/mailer');

const otps = new Map();

function tokenFor(user){
  return jwt.sign({id:user._id || user.id, role:user.role}, process.env.JWT_SECRET || 'medisync_secret_key', {expiresIn:'7d'});
}
function initials(name='User'){
  return name.replace(/^Dr\.\s*/i,'').trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase() || 'U';
}
function publicUser(user){
  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    specialty: user.specialty || '',
    initials: initials(user.name),
    phoneVerified: user.phoneVerified,
    profileComplete: user.role !== 'doctor' ? true : Boolean(user.profileComplete),
  };
}
function emailValid(email){ return Boolean(email && email.includes('@')); }
function phoneValid(phone){ return /^\d{10}$/.test(phone || ''); }
function makeOtp(){ return String(Math.floor(100000 + Math.random() * 900000)); }

exports.sendOtp = async (req,res)=>{
  try{
    const {email, phone}=req.body;
    if(!emailValid(email)) return res.status(400).json({message:'Invalid email. Email must contain @'});
    if(!phoneValid(phone)) return res.status(400).json({message:'Invalid phone number. Enter exactly 10 digits.'});
    const otp = makeOtp();
    otps.set(email.toLowerCase(), {otp, phone, expires:Date.now()+5*60*1000});
    await sendOTPEmail(email, otp);
    res.json({message:'OTP sent successfully to your email'});
  }catch(error){
    console.error('Email Error:', error.message);
    res.status(500).json({message:'Could not send OTP. Check EMAIL_USER and EMAIL_PASS in backend .env'});
  }
};

exports.signup = async (req,res)=>{
  try{
    const {name,email,phone,password,role,otp}=req.body;
    if(!name || !name.trim()) return res.status(400).json({message:'Full name is required'});
    if(!emailValid(email)) return res.status(400).json({message:'Invalid email. Email must contain @'});
    if(!phoneValid(phone)) return res.status(400).json({message:'Invalid phone number. Enter exactly 10 digits'});
    if(!password || password.length < 4) return res.status(400).json({message:'Password must be at least 4 characters'});

    const saved=otps.get(email.toLowerCase());
    if(!saved) return res.status(400).json({message:'Please request OTP first'});
    if(saved.expires < Date.now()) { otps.delete(email.toLowerCase()); return res.status(400).json({message:'OTP expired. Click Send OTP again.'}); }
    if(saved.otp !== otp) return res.status(400).json({message:'Invalid OTP'});
    if(saved.phone !== phone) return res.status(400).json({message:'Phone number does not match OTP request'});

    const existing=await User.findOne({email: email.toLowerCase()});
    if(existing) return res.status(400).json({message:'User already exists'});
    const hashedPassword=await bcrypt.hash(password,10);
    const finalRole = role === 'doctor' ? 'doctor' : 'patient';
    const user=await User.create({
      name:name.trim(),
      email:email.toLowerCase(),
      phone,
      password:hashedPassword,
      role:finalRole,
      phoneVerified:true,
      profileComplete: finalRole === 'patient',
    });
    otps.delete(email.toLowerCase());
    const token=tokenFor(user);
    res.status(201).json({message:'User registered successfully',token,user:publicUser(user)});
  }catch(error){res.status(500).json({message:error.message || 'Signup failed'});}
};

exports.login = async (req,res)=>{
  try{
    const {email,password}=req.body;
    console.log("Login email received:", email);
    const user=await User.findOne({email: String(email||'').toLowerCase()});
    if(!user) return res.status(400).json({message:'Invalid credentials'});
    const isMatch=await bcrypt.compare(password,user.password);
    if(!isMatch) return res.status(400).json({message:'Invalid credentials'});
    const token=tokenFor(user);
    res.status(200).json({token,user:publicUser(user)});
  }catch(error){res.status(500).json({message:error.message || 'Login failed'});}
};

exports.forgotPassword = async (req,res)=>{
  try{
    const {email}=req.body;
    if(!emailValid(email)) return res.status(400).json({message:'Enter a valid email containing @'});
    const user=await User.findOne({email:String(email).toLowerCase()});
    if(!user) return res.json({message:'Password reset link sent if email exists'});
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 15*60*1000;
    await user.save();
    const resetLink=`http://localhost:5173/reset-password/${resetToken}`;
    await sendOTPEmail(email, `Reset your password here: ${resetLink}`);
    res.json({message:'Password reset link sent to your email'});
  }catch(error){res.status(500).json({message:error.message});}
};

exports.resetPassword = async (req,res)=>{
  try{
    const {token,password}=req.body;
    const user = await User.findOne({resetToken:token, resetTokenExpiry:{$gt:Date.now()}});
    console.log("User found:", user ? user.email : "No user");
    if(!user) return res.status(400).json({message:'Invalid or expired reset link'});
    user.password = await bcrypt.hash(password,10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();
    res.json({message:'Password changed successfully'});
  }catch(error){res.status(500).json({message:error.message});}
};
