// load env as early as possible
require('dotenv').config();

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const bodyparser = require('body-parser');
const { MongoClient } = require('mongodb');
const cors = require('cors');

app.use(cors());
app.use(bodyparser.json());

// Use MONGO_URI from .env (Atlas) or fall back to localhost
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const client = new MongoClient(mongoUri);

// DB name from .env or fallback
const dbName = process.env.DB_NAME || 'Expense-Manager';

client.connect();

app.post ('/signin', async (req, res) => {
  const detail=req.body
  const db = client.db(dbName);
  const collection = db.collection('UserSignins');
  const findResult = await collection.findOne({email:req.body.email , password:req.body.password});
  if(findResult){
   return  res.send({success:true})
  }
  res.send({success:false})
})
app.post ('/signup', async (req, res) => {
  const detail=req.body
  const db = client.db(dbName);
  const collection = db.collection('UserSignins');
  const existinguser=await collection.findOne({email: req.body.email})
  if(existinguser){
    return res.json({success:false , message: "User already registered"})
  }
  const findResult = await collection.insertOne(detail);
    res.send({success:true, result:findResult})
})
app.delete ('/dashboard/:user', async (req, res) => {
  const detail=req.body.id
  const user=req.params.user
  const db = client.db(dbName);
  const collection = db.collection(`UserExpense${user}`);
  const findResult = await collection.deleteOne({id: detail});
    res.send({success:true, result:findResult})
})
app.post ('/dashboard/:user', async (req, res) => {
  const newexpense=req.body
  const user =req.params.user    
  const db = client.db(dbName);
  const collection = db.collection(`UserExpense${user}`);
  const findResult = await collection.insertOne(newexpense);
    res.send({success:true, result:findResult})
})
app.get ('/dashboard/:user', async (req, res) => {
  const user =req.params.user    
  const db = client.db(dbName);
  const collection = db.collection(`UserExpense${user}`);
  const findResult = await collection.find({}).toArray();
    res.send({success:true, result:findResult})
})
app.listen(port, () => {
  console.log(`Example app listening on port http://localhost:${port}`)
})
